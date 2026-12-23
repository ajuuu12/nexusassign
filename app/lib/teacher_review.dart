import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'admin.dart' show fetchList;
import 'api.dart';
import 'format.dart';
import 'platform.dart';
import 'student.dart' show latePolicy;
import 'theme.dart';
import 'visuals.dart';
import 'widgets.dart';

(String, Tone) _state(J r) => switch (r['state']) { 'graded' => ('Graded', Tone.green), 'submitted' => ('To grade', Tone.blue), 'missing' => ('Not submitted', Tone.red), _ => ('Not yet', Tone.neutral) };
String _timing(J r) => switch (r['timing']) { 'late' => '${count(r['daysLate'], 'day')} late, ${mark(r['penaltyPct'])}% penalty', 'grace' => 'In grace period', _ => r['extended'] == true ? 'On time, extended' : 'On time' };
const _reasons = {'identical_file': 'Identical file', 'same_picture': 'Same picture', 'copied_text': 'Copied text', 'similar_handwriting': 'Similar handwriting'};

class AssignmentPage extends StatefulWidget {
  const AssignmentPage(this.id, {super.key, this.tab});
  final String id;
  final String? tab;
  @override
  State<AssignmentPage> createState() => _AssignmentPageState();
}

class _AssignmentPageState extends State<AssignmentPage> with SingleTickerProviderStateMixin {
  late final tabs = TabController(length: 3, vsync: this, initialIndex: widget.tab == 'similarity' ? 1 : 0, animationDuration: Duration.zero)..addListener(() => setState(() {}));
  String only = 'all';
  @override
  void dispose() { tabs.dispose(); super.dispose(); }

  Future<void> shareAssignment(BuildContext context, J a) async {
    final link = Uri.base.resolve('/student/assignments/${a['id']}').toString();
    final message = 'Assignment: ${a['title']}\nSign in with your student account to view and submit: \n$link';
    await showDialog<void>(context: context, builder: (c) => AlertDialog(
      title: const Text('Share assignment'),
      content: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
        const Text('Students must sign in. Only students in this class can open the assignment.'),
        const SizedBox(height: 12),
        SelectableText(link),
      ]),
      actions: [
        TextButton(onPressed: () => Navigator.pop(c), child: const Text('Close')),
        TextButton(onPressed: () => openUrl('https://wa.me/?text=${Uri.encodeComponent(message)}'), child: const Text('WhatsApp')),
        FilledButton.icon(onPressed: () async {
          try { await Clipboard.setData(ClipboardData(text: link)); if (c.mounted) toast(c, 'Assignment link copied.'); }
          catch (_) { if (c.mounted) toast(c, 'Select the link to copy it manually.'); }
        }, icon: const Icon(Icons.copy), label: const Text('Copy link')),
      ],
    ));
  }

  Future<void> export(J a, String kind) async {
    final r = await api.post('/teacher/assignments/${a['id']}/export', {'kind': kind});
    openUrl(r['url'], downloadAs: r['name']);
  }

  @override
  Widget build(BuildContext context) => Load<J>(
        skeleton: SkeletonKind.detail,
        fetch: () async => await api.get('/teacher/assignments/${widget.id}'),
        builder: (context, a, reload) => PageBody(
          above: BackLink('Assignments', () => context.go('/teacher/assignments')), title: a['title'], subtitle: '${a['className']}, ${a['subjectName']}. Due ${when(a['dueAt'])} (${relative(a['dueAt'])}).',
          actions: [
            FilledButton.icon(onPressed: () => shareAssignment(context, a), icon: const Icon(Icons.share_outlined), label: const Text('Share assignment')),
            OutlinedButton(onPressed: () => context.go('/teacher/assignments/${a['id']}/edit'), child: const Text('Edit')),
            Act('Download all', a['submitted'] == 0 ? null : () => export(a, 'zip'), primary: false, icon: Icons.download_outlined), Act('Marks sheet', () => export(a, 'csv'), primary: false),
            RowMenu({'Delete assignment': () async { if (await confirm(context, title: 'Delete "${a['title']}"?', text: 'All submissions, marks and feedback for this assignment are deleted too. This cannot be undone.', action: 'Delete assignment', run: () => api.delete('/teacher/assignments/${a['id']}')) && context.mounted) context.go('/teacher/assignments'); }}),
          ],
          children: [
            LayoutBuilder(builder: (context, bounds) {
              final small = bounds.maxWidth < 550;
              return TabBar(
                controller: tabs,
                isScrollable: !small,
                tabAlignment: small ? TabAlignment.fill : TabAlignment.start,
                labelStyle: small ? const TextStyle(fontFamily: 'Plex', fontSize: 13, fontWeight: FontWeight.w600) : null,
                labelPadding: small ? const EdgeInsets.symmetric(horizontal: 3) : null,
                tabs: [
                  Tab(text: small ? 'Submissions' : 'Submissions (${a['submitted']} of ${a['total']})'),
                  Tab(text: small || a['flags'] == 0 ? 'Similarity' : 'Similarity (${a['flags']} open)'),
                  const Tab(text: 'Details'),
                ],
              );
            }),
            if (MediaQuery.sizeOf(context).width < 582)
              Padding(
                padding: const EdgeInsets.only(top: 10),
                child: Text("${a['submitted']} of ${a['total']} submitted · ${count(a['flags'], 'open flag')}", style: const TextStyle(color: C.muted)),
              ),
            const SizedBox(height: 18),
            switch (tabs.index) { 0 => _submissions(a, reload), 1 => PairsPanel(assignmentId: a['id']), _ => _details(a) },
          ],
        ),
      );

  Widget _submissions(J a, Future<void> Function() reload) {
    final all = List<J>.from(a['roster']), waiting = all.where((r) => r['submission'] == null).length;
    final filters = {'all': ('Everyone', all), 'submitted': ('Submitted', all.where((r) => r['submission'] != null).toList()), 'grade': ('To grade', all.where((r) => r['state'] == 'submitted').toList()), 'late': ('Late', all.where((r) => r['submission'] != null && r['timing'] == 'late').toList()), 'none': ('Not submitted', all.where((r) => r['submission'] == null).toList())};
    final shown = filters[only]!.$2;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Wrap(alignment: WrapAlignment.spaceBetween, spacing: 12, runSpacing: 10, crossAxisAlignment: WrapCrossAlignment.center, children: [
        Wrap(spacing: 8, runSpacing: 8, children: [for (final f in filters.entries) ChoiceChip(label: Text('${f.value.$1}  ${f.value.$2.length}'), selected: only == f.key, onSelected: (_) => setState(() => only = f.key))]),
        Act('Send reminder', waiting == 0 ? null : () async { final r = await api.post('/teacher/assignments/${a['id']}/remind'); if (mounted) toast(context, 'Reminder sent to ${count(r['sent'], 'student')}.'); }, primary: false, icon: Icons.notifications_none),
      ]),
      const SizedBox(height: 14),
      Panel(
        padding: EdgeInsets.zero,
        child: shown.isEmpty
            ? Notice(title: all.isEmpty ? 'No students in this class' : 'Nobody here', text: all.isEmpty ? 'Open the class to add students.' : 'No student matches this filter.',
                action: all.isEmpty ? OutlinedButton(onPressed: () => context.go('/teacher/classes/${a['classId']}'), child: const Text('Open class')) : null)
            : DataList(cols: const [Col('Student', flex: 4), Col('Status', flex: 2), Col('Submitted', flex: 4), Col('Marks', flex: 2), Col('Action', flex: 3)], rows: [
                for (final r in shown)
                  RowItem(onTap: r['submission'] == null ? null : () => context.go('/teacher/assignments/${a['id']}/student/${r['studentId']}'), [
                    Person(r['name'], r['rollNo']),
                    Wrap(spacing: 6, runSpacing: 4, children: [Tag(_state(r).$1, tone: _state(r).$2), if (r['flags'] > 0) const Tag('Similar', tone: Tone.amber)]),
                    r['submission'] == null ? Text(r['extended'] == true ? 'Extended to ${when(r['dueAt'])}' : 'Nothing yet', style: const TextStyle(color: C.muted)) : Two(when(r['submission']['submittedAt']), _timing(r)),
                    r['submission']?['marks'] == null ? const Text('Not graded', style: TextStyle(color: C.muted)) : Text('${mark(r['submission']['final'])} / ${mark(a['maxMarks'])}', style: const TextStyle(fontWeight: FontWeight.w600)),
                    if (r['submission'] != null)
                      TextButton(onPressed: () => context.go('/teacher/assignments/${a['id']}/student/${r['studentId']}'), child: const Text('View work'))
                    else const Text('—', style: TextStyle(color: C.muted)),

                  ]),
              ]),
      ),
    ]);
  }

  Widget _details(J a) => Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Panel(title: 'Instructions', child: SelectionArea(child: Text('${a['instructions']}'.isEmpty ? 'No written instructions.' : '${a['instructions']}', style: Theme.of(context).textTheme.bodyLarge))),
        if ((a['files'] as List).isNotEmpty) Panel(title: 'Reference material', child: Column(children: [for (final f in List<J>.from(a['files'])) FileRow(f)])),
        Panel(title: 'Rules', child: Text('Maximum marks: ${mark(a['maxMarks'])}\n${latePolicy(a)}\nAccepted files: ${(a['allowedTypes'] as List).isEmpty ? 'every supported type' : (a['allowedTypes'] as List).join(', ')}')),
      ]);
}

class GradePage extends StatefulWidget {
  const GradePage(this.id, this.student, {super.key});
  final String id, student;
  @override
  State<GradePage> createState() => _GradePageState();
}

class _GradePageState extends State<GradePage> {
  final marks = TextEditingController(), feedback = TextEditingController();
  bool waived = false;
  String? loaded;
  String? error;

  @override
  void dispose() { marks.dispose(); feedback.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) => Load<J>(
        skeleton: SkeletonKind.detail,
        fetch: () async => await api.get('/teacher/assignments/${widget.id}'),
        builder: (context, a, reload) {
          final done = List<J>.from(a['roster']).where((r) => r['submission'] != null).toList(), i = done.indexWhere((r) => r['studentId'] == widget.student);
          final back = BackLink(a['title'], () => context.go('/teacher/assignments/${widget.id}'));
          if (i < 0) return PageBody(above: back, title: 'No submission', children: const [Panel(child: Notice(title: 'Nothing to grade', text: 'This student has not submitted anything yet.'))]);
          final r = done[i], s = r['submission'] as J, files = List<J>.from(s['files']), pics = files.where((f) => imageTypes.contains(f['ext'])).toList();
          final identity = '${s['id']}:${s['version']}';
          if (loaded != identity) { loaded = identity; marks.text = mark(s['marks']); feedback.text = s['feedback'] ?? ''; waived = s['waived'] == true; }
          final next = [...done.skip(i + 1), ...done.take(i)].where((x) => x['state'] == 'submitted').firstOrNull;
          final given = num.tryParse(marks.text), pct = r['penaltyPct'] as num, cut = waived ? 0 : pct;
          void open(String id) => context.go('/teacher/assignments/${widget.id}/student/$id');
          final work = Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Panel(title: 'Submitted files (${files.length})', child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              if (files.isEmpty) const Text('No files were attached.'),
              for (final f in files) FileRow(f),
              if ('${s['comment']}'.isNotEmpty) Text('Comment: ${s['comment']}'),
              for (final p in pics) Padding(padding: const EdgeInsets.only(top: 12), child: Container(decoration: BoxDecoration(borderRadius: BorderRadius.circular(8), border: Border.all(color: C.line)), child: Picture(p, key: ValueKey(p['id'])))),
            ])),
          ]);
          final form = Panel(
            title: 'Marks and feedback',
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Field('Marks out of ${mark(a['maxMarks'])}', marks, number: true, onChanged: (_) => setState(() {})),
              if (pct > 0) ...[
                CheckboxListTile(contentPadding: EdgeInsets.zero, controlAffinity: ListTileControlAffinity.leading, title: Text('Waive the ${mark(pct)}% late penalty'), value: waived, onChanged: (v) => setState(() => waived = v ?? false)),
                const SizedBox(height: 8),
              ],
              Field('Feedback', feedback, lines: 5),
              if (given != null && given.isFinite && given <= a['maxMarks']) Padding(padding: const EdgeInsets.only(bottom: 14), child: Text('Final marks: ${mark((given * (100 - cut)).round() / 100)} / ${mark(a['maxMarks'])}${cut > 0 ? ' (after ${mark(cut)}% late penalty)' : ''}', style: const TextStyle(fontWeight: FontWeight.w600))),
              if (error != null) Semantics(liveRegion: true, child: Banner2(error!, tone: Tone.red)),
              Wrap(spacing: 10, runSpacing: 10, children: [
                Act(s['marks'] == null ? 'Release marks' : 'Update marks', given == null ? null : () async {
                  setState(() => error = null);
                  try {
                    await api.put('/teacher/submissions/${s['id']}/grade', {'marks': given, 'feedback': feedback.text, 'waived': waived, 'version': s['version']});
                    await reload();
                    if (context.mounted) toast(context, 'Marks released to ${r['name']}.');
                  } catch (e) { if (mounted) setState(() => error = errorText(e)); }
                }),
                if (next != null) OutlinedButton(onPressed: () => open(next['studentId']), child: const Text('Next to grade')),
              ]),
            ]),
          );
          return PageBody(
            above: back, title: r['name'], subtitle: '${r['rollNo']}. Submitted ${when(s['submittedAt'])}.',
            actions: [
              IconButton(tooltip: 'Previous student', onPressed: i > 0 ? () => open(done[i - 1]['studentId']) : null, icon: const Icon(Icons.chevron_left)), Text('${i + 1} of ${done.length}'),
              IconButton(tooltip: 'Next student', onPressed: i < done.length - 1 ? () => open(done[i + 1]['studentId']) : null, icon: const Icon(Icons.chevron_right)),
            ],
            children: [
              Wrap(spacing: 8, runSpacing: 8, children: [Tag(_state(r).$1, tone: _state(r).$2), Tag(_timing(r), tone: r['timing'] == 'late' ? Tone.red : r['timing'] == 'grace' ? Tone.amber : Tone.neutral), if (s['version'] > 1) Tag('Version ${s['version']}')]),
              const SizedBox(height: 16),
              if (r['flags'] > 0) Banner2('This work is similar to another submission. Review it before you give marks.', action: TextButton(onPressed: () => context.go('/teacher/assignments/${widget.id}?tab=similarity'), child: const Text('Review'))),
              if (isCompact(context)) ...[work, form] else Row(crossAxisAlignment: CrossAxisAlignment.start, children: [Expanded(flex: 6, child: work), const SizedBox(width: 20), Expanded(flex: 5, child: form)]),
            ],
          );
        },
      );
}

Widget _pairTable(BuildContext context, List<J> pairs, {bool withTitle = false}) => DataList(cols: [const Col('Students', flex: 4), if (withTitle) const Col('Assignment', flex: 3), const Col('Why it was flagged', flex: 3), const Col('Content match', flex: 2), const Col('Handwriting match', flex: 2), const Col('Decision', flex: 2)], rows: [
      for (final p in pairs)
        RowItem(onTap: () => context.go('/teacher/similarity/${p['id']}'), [
          Two('${p['a']['name']} and ${p['b']['name']}', '${p['a']['rollNo']}, ${p['b']['rollNo']}'), if (withTitle) Text('${p['title']}'),
          Text((p['reasons'] as List).map((r) => _reasons[r]).join(', ')), Text(p['copied'] == null && p['duplicate'] == 0 ? 'No text' : percent(p['duplicate'])), Text(p['handwriting'] == null ? 'Not handwritten' : percent(p['handwriting'])), _decision(p['status']),
        ]),
    ]);
Widget _decision(String s) => Tag(switch (s) { 'cleared' => 'No problem', 'confirmed' => 'Confirmed', _ => 'To review' }, tone: switch (s) { 'cleared' => Tone.green, 'confirmed' => Tone.red, _ => Tone.amber });
const _caution = 'Percentages point you to work worth reading side by side. They are not proof of copying: siblings, shared notes or similar pens can look alike.';

class PairsPanel extends StatelessWidget {
  const PairsPanel({super.key, required this.assignmentId});
  final String assignmentId;
  @override
  Widget build(BuildContext context) => Load<J>(
        skeleton: SkeletonKind.inline,
        fetch: () async => await api.get('/teacher/assignments/$assignmentId/pairs'),
        builder: (context, d, reload) {
          final pairs = List<J>.from(d['pairs']), info = d['analysis'] as J?, pending = d['pending'] == true;
          return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Wrap(alignment: WrapAlignment.spaceBetween, crossAxisAlignment: WrapCrossAlignment.center, spacing: 12, runSpacing: 10, children: [
              Text(pending ? 'New or changed work is awaiting a completed check.' : info == null ? 'Submissions are compared automatically as they arrive.' : 'Last check ${relative(info['at'])}: ${count(info['compared'], 'submission')} compared${info['unreadable'] > 0 ? ', ${info['unreadable']} could not be read' : ''}.', style: const TextStyle(color: C.muted)),
              Act('Check again', () async { await api.post('/teacher/assignments/$assignmentId/analyze'); await reload(); if (context.mounted) toast(context, 'Check requested.'); }, primary: false, icon: Icons.refresh),
            ]),
            const SizedBox(height: 14),
            if ((info?['unreadableFiles'] ?? 0) > 0) Banner2('${info!['unreadableFiles']} file(s) had limited or unavailable extraction. Exact file matches can still be detected; review these files manually.'),
            Panel(padding: EdgeInsets.zero, child: pairs.isEmpty ? Notice(title: pending ? 'Check pending' : (d['submissions'] ?? 0) < 2 ? 'Not enough submissions yet' : 'No similar submissions flagged', text: pending ? 'Select Check again if the automatic check has not finished.' : (d['submissions'] ?? 0) < 2 ? 'Two students must submit before their work can be compared.' : 'No extracted similarity passed the threshold. This is not proof of originality.') : _pairTable(context, pairs)),
            if (pairs.isNotEmpty) const Text(_caution, style: TextStyle(color: C.muted)),
          ]);
        },
      );
}

class SimilarityPage extends StatelessWidget {
  const SimilarityPage({super.key});
  @override
  Widget build(BuildContext context) => Load<List<J>>(
        fetch: () => fetchList('/teacher/pairs'),
        builder: (context, all, _) {
          final open = all.where((p) => p['status'] == 'open').toList(), done = all.where((p) => p['status'] != 'open').toList();
          return PageBody(title: 'Similarity', subtitle: 'Copied text, repeated pictures and matching handwriting across your assignments', children: [
            Panel(title: 'To review', padding: const EdgeInsets.only(top: 12), child: open.isEmpty ? const Notice(title: 'Nothing to review', text: 'New submissions are compared automatically. Similar pairs appear here.') : _pairTable(context, open, withTitle: true)),
            if (done.isNotEmpty) Panel(title: 'Reviewed', padding: const EdgeInsets.only(top: 12), child: _pairTable(context, done, withTitle: true)),
            if (all.isNotEmpty) const Text(_caution, style: TextStyle(color: C.muted)),
          ]);
        },
      );
}

class ComparePage extends StatefulWidget {
  const ComparePage(this.id, {super.key});
  final String id;
  @override
  State<ComparePage> createState() => _ComparePageState();
}

class _ComparePageState extends State<ComparePage> {
  TextEditingController? note;
  @override
  void dispose() { note?.dispose(); super.dispose(); }

  Widget side(J who, J s) {
    final files = List<J>.from(s['files']), text = '${s['text']}'.trimRight();
    return Panel(
      title: who['name'],
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Text('${who['rollNo']}. Submitted ${when(s['submittedAt'])}.', style: const TextStyle(color: C.muted)), const SizedBox(height: 12),
        for (final f in files) FileRow(f),
        for (final f in files.where((f) => imageTypes.contains(f['ext']))) Padding(padding: const EdgeInsets.only(top: 6, bottom: 6), child: Picture(f, key: ValueKey(f['id']))),
        if (text.isNotEmpty) Padding(padding: const EdgeInsets.only(top: 10), child: SelectionArea(child: Text.rich(TextSpan(children: _spans(text, List.from(s['ranges']))), style: const TextStyle(height: 1.65)))),
      ]),
    );
  }

  List<TextSpan> _spans(String t, List ranges) {
    final out = <TextSpan>[];
    var at = 0;
    for (final r in ranges) {
      final a = (r[0] as int).clamp(at, t.length), b = (r[1] as int).clamp(a, t.length);
      out..add(TextSpan(text: t.substring(at, a)))..add(TextSpan(text: t.substring(a, b), style: const TextStyle(backgroundColor: Color(0xFFF0E3C4))));
      at = b;
    }
    return out..add(TextSpan(text: t.substring(at)));
  }

  @override
  Widget build(BuildContext context) => Load<J>(
        skeleton: SkeletonKind.detail,
        fetch: () async => await api.get('/teacher/pairs/${widget.id}'),
        builder: (context, p, reload) {
          note ??= TextEditingController(text: p['note']);
          Future<void> decide(String s, String done) async { await api.put('/teacher/pairs/${p['id']}', {'status': s, 'note': note!.text}); await reload(); if (context.mounted) toast(context, done); }
          final a = side(p['a'], p['sideA']), b = side(p['b'], p['sideB']);
          final marked = (p['sideA']['ranges'] as List).isNotEmpty;
          return PageBody(
            maxWidth: 1240, above: BackLink(p['title'], () => context.go('/teacher/assignments/${p['assignmentId']}?tab=similarity')), title: '${p['a']['name']} and ${p['b']['name']}', subtitle: (p['reasons'] as List).map((r) => _reasons[r]).join(', '),
            children: [
              Panel(
                child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                  Wrap(spacing: 36, runSpacing: 12, crossAxisAlignment: WrapCrossAlignment.center, children: [
                    _stat('Overall file/text match', p['duplicate']), if (p['copied'] != null) _stat('Copied wording', p['copied']), if (p['vocabulary'] != null) _stat('Shared vocabulary', p['vocabulary']), if (p['handwriting'] != null) _stat('Handwriting match', p['handwriting']), _decision(p['status']),
                  ]),
                  const SizedBox(height: 14), const Text(_caution, style: TextStyle(color: C.muted)), const SizedBox(height: 14),
                  Field('Note', note!, lines: 2, help: 'Only you can see this.'),
                  Wrap(spacing: 10, runSpacing: 10, children: [
                    Act('No problem', () => decide('cleared', 'Marked as no problem.'), primary: false), Act('Confirm as copied', () => decide('confirmed', 'Confirmed. Marks are not changed automatically.'), primary: false),
                    if (p['status'] != 'open') Act('Reopen', () => decide('open', 'Moved back to review.'), primary: false),
                  ]),
                ]),
              ),
              if (marked) const Padding(padding: EdgeInsets.only(bottom: 12), child: Text('Highlighted passages appear in both submissions.', style: TextStyle(color: C.muted))),
              if (isCompact(context)) ...[a, b] else Row(crossAxisAlignment: CrossAxisAlignment.start, children: [Expanded(child: a), const SizedBox(width: 20), Expanded(child: b)]),
            ],
          );
        },
      );
  Widget _stat(String l, num v) => SizedBox(width: 150, child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(percent(v), style: const TextStyle(fontSize: 28, height: 1.2, fontWeight: FontWeight.w600)), Text(l, style: const TextStyle(color: C.muted)), const SizedBox(height: 8), Bar(v.toDouble(), color: v >= .7 ? C.red : C.amber)]));
}
