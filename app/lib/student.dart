import 'dart:async';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'admin.dart' show fetchList;
import 'api.dart';
import 'format.dart';
import 'platform.dart';
import 'theme.dart';
import 'visuals.dart';
import 'widgets.dart';

(String, Tone) studentState(J a) => switch (a['state']) {
      'graded' => ('Graded', Tone.green),
      'submitted' => ('Submitted', Tone.blue),
      'missed' => ('Closed, not submitted', Tone.red),
      'overdue' => (a['now']['timing'] == 'grace' ? 'In grace period' : 'Overdue', a['now']['timing'] == 'grace' ? Tone.amber : Tone.red),
      _ => local(a['dueAt']).difference(DateTime.now()).inHours < 24 ? ('Due soon', Tone.amber) : ('To do', Tone.neutral),
    };

String latePolicy(J a) {
  final g = a['graceHours'] as num, per = a['penaltyPerDay'] as num, max = a['maxPenaltyPct'] as num;
  final grace = g > 0 ? 'Work handed in within ${count(g, 'hour')} after the deadline has no penalty. ' : '';
  if (a['acceptLate'] != true) return g == 0 ? 'Submissions close at the deadline.' : '${grace}After that the assignment closes.';
  if (per == 0 || max == 0) return '${grace}Late work is accepted without a penalty.';
  return '$grace${g > 0 ? 'After that' : 'After the deadline'}, each day late takes off ${mark(per)}% of the marks awarded, up to ${mark(max)}%.';
}

class StudentHome extends StatelessWidget {
  const StudentHome({super.key});
  @override
  Widget build(BuildContext context) => Load<List<J>>(
        fetch: () => fetchList('/student/assignments'),
        builder: (context, all, _) {
          final todo = all.where((a) => a['state'] == 'pending' || a['state'] == 'overdue').toList();
          final rest = all.where((a) => !todo.contains(a)).toList().reversed.toList();
          final first = '${session.user?['name'] ?? ''}'.split(' ').first;
          Widget list(List<J> items, {required bool open}) => DataList(cols: [const Col('Assignment', flex: 5), Col(open ? 'Due' : 'Deadline', flex: 3), const Col('Status', flex: 2)], rows: [
                for (final a in items)
                  RowItem(onTap: () => context.go('/student/assignments/${a['id']}'), [
                    Row(children: [DateTile(a['dueAt']), const SizedBox(width: 14), Expanded(child: Two(a['title'], a['subjectName']))]),
                    open ? Two(when(a['dueAt']), relative(a['dueAt'])) : Text(when(a['dueAt'])),
                    Wrap(spacing: 8, crossAxisAlignment: WrapCrossAlignment.center, children: [Tag(studentState(a).$1, tone: studentState(a).$2), if (a['state'] == 'graded') Text('${mark(a['submission']['final'])} / ${mark(a['maxMarks'])}', style: const TextStyle(fontWeight: FontWeight.w600))]),
                  ]),
              ]);
          return PageBody(
            title: '${greeting()}, $first',
            subtitle: todo.isEmpty ? 'You have nothing left to submit.' : '${count(todo.length, 'assignment')} left to submit.',
            children: [
              if ('${session.user?['className'] ?? ''}'.isEmpty) const Banner2('You are not in a class yet. Ask your administrator to add you.'),
              if (todo.isNotEmpty) _NextUp(todo.firstWhere((a) => a['state'] == 'pending', orElse: () => todo.first)),
              Panel(title: 'To submit', padding: const EdgeInsets.only(top: 12), child: todo.isEmpty ? const Notice(title: 'All caught up', text: 'New assignments will appear here.') : list(todo, open: true)),
              if (rest.isNotEmpty) Panel(title: 'Submitted and closed', padding: const EdgeInsets.only(top: 12), child: list(rest, open: false)),
            ],
          );
        },
      );
}

class MarksPage extends StatelessWidget {
  const MarksPage({super.key});
  @override
  Widget build(BuildContext context) => Load<List<J>>(
        fetch: () => fetchList('/student/assignments'),
        builder: (context, all, _) {
          final graded = all.where((a) => a['state'] == 'graded').toList().reversed.toList();
          final bySubject = <String, List<J>>{};
          for (final a in graded) { (bySubject[a['subjectName']] ??= []).add(a); }
          return PageBody(title: 'Marks', subtitle: graded.isEmpty ? null : '${count(graded.length, 'assignment')} graded', children: [
            if (graded.isEmpty) const Panel(child: Notice(title: 'No marks yet', text: 'Marks and feedback appear here as soon as your teacher releases them.')),
            for (final e in bySubject.entries)
              Panel(
                title: e.key,
                trailing: Padding(padding: const EdgeInsets.only(right: 8), child: Text('${mark(e.value.fold<num>(0, (s, a) => s + a['submission']['final']))} / ${mark(e.value.fold<num>(0, (s, a) => s + a['maxMarks']))}', style: const TextStyle(fontWeight: FontWeight.w600))),
                padding: const EdgeInsets.only(top: 12),
                child: DataList(cols: const [Col('Assignment', flex: 3), Col('Marks'), Col('Late penalty'), Col('Feedback', flex: 4)], rows: [
                  for (final a in e.value)
                    RowItem(onTap: () => context.go('/student/assignments/${a['id']}'), [
                      Text('${a['title']}', style: const TextStyle(fontWeight: FontWeight.w600)),
                      Text('${mark(a['submission']['final'])} / ${mark(a['maxMarks'])}', style: const TextStyle(fontWeight: FontWeight.w600)),
                      Text(a['submission']['waived'] == true || a['submission']['penaltyPct'] == 0 ? 'None' : '${mark(a['submission']['penaltyPct'])}%'),
                      Text('${a['submission']['feedback']}'.isEmpty ? 'No written feedback' : '${a['submission']['feedback']}', maxLines: 2, overflow: TextOverflow.ellipsis),
                    ]),
                ]),
              ),
          ]);
        },
      );
}

class StudentAssignment extends StatefulWidget {
  const StudentAssignment(this.id, {super.key});
  final String id;
  @override
  State<StudentAssignment> createState() => _StudentAssignmentState();
}

class _StudentAssignmentState extends State<StudentAssignment> {
  List<PickedFile> files = [];
  final comment = TextEditingController();
  bool replacing = false;
  late final Timer tick;
  VoidCallback? refresh;

  @override
  void initState() {
    super.initState();
    // Refresh the server's submission rules when a deadline or penalty changes.
    tick = Timer.periodic(const Duration(seconds: 30), (_) => refresh?.call());
  }

  @override
  void dispose() {
    tick.cancel();
    comment.dispose();
    super.dispose();
  }

  Future<void> askMoreTime(J a, Future<void> Function() reload) async {
    final due = local(a['dueAt']), from = due.isAfter(DateTime.now()) ? due : DateTime.now(), reason = TextEditingController();
    DateTime? to;
    if (await showForm(context, title: 'Ask for more time', action: 'Send request', fields: (set) => [
      Text('Current deadline: ${when(a['dueAt'])}', style: const TextStyle(color: C.muted)), const SizedBox(height: 14),
      DateField('New deadline', value: to, time: true, first: from, onChanged: (v) => set(() => to = v)),
      Field('Reason', reason, lines: 3, help: 'Write at least 10 characters for ${a['teacherName']} to review.'),
    ], submit: () async {
      if (to == null) throw ApiError('Choose the new deadline you need.');
      await api.post('/student/assignments/${a['id']}/extension', {'requestedDueAt': to!.toUtc().toIso8601String(), 'reason': reason.text});
    })) { await reload(); if (mounted) toast(context, 'Request sent.'); }
  }

  @override
  Widget build(BuildContext context) => Load<J>(
        skeleton: SkeletonKind.detail,
        fetch: () async => await api.get('/student/assignments/${widget.id}'),
        builder: (context, a, reload) {
          final sub = a['submission'] as J?, exts = List<J>.from(a['extensions']), refs = List<J>.from(a['files']);
          refresh = () {
            final now = DateTime.now();
            final timing = a['now'];
            final elapsed = now.difference(local(a['graceEndsAt']));
            if (timing['timing'] == 'on_time' && now.isAfter(local(a['dueAt'])) ||
                timing['timing'] == 'grace' && elapsed > Duration.zero ||
                timing['timing'] == 'late' && elapsed.inDays >= timing['daysLate']) {
              reload();
            } else {
              setState(() {});
            }
          };
          final (label, tone) = studentState(a);
          final side = Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            if (sub?['marks'] != null) _marks(a, sub!),
            if (sub != null) _submitted(a, sub, reload),
            if (a['closed'] == true && sub == null) const Panel(title: 'Your work', child: Text('This assignment is closed. You did not submit anything before it closed.')),
            if (a['closed'] != true && sub?['marks'] == null && (sub == null || replacing)) _submit(a, sub, reload),
            if (sub == null || exts.isNotEmpty) _extension(a, sub, exts, reload),
          ]);
          final main = Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Panel(title: 'Instructions', child: SelectionArea(child: Text('${a['instructions']}'.isEmpty ? 'No written instructions.' : '${a['instructions']}', style: Theme.of(context).textTheme.bodyLarge))),
            if (refs.isNotEmpty) Panel(title: 'Reference material', padding: const EdgeInsets.fromLTRB(20, 14, 20, 12), child: Column(children: [for (final f in refs) FileRow(f)])),
            Panel(title: 'Late work', child: Text(latePolicy(a))),
          ]);
          return PageBody(
            above: BackLink('Assignments', () => context.go('/student')),
            title: a['title'], subtitle: '${a['subjectName']} (${a['subjectCode']}), ${a['teacherName']}',
            children: [
              Wrap(spacing: 28, runSpacing: 12, crossAxisAlignment: WrapCrossAlignment.center, children: [
                Tag(label, tone: tone),
                Text.rich(TextSpan(children: [const TextSpan(text: 'Due ', style: TextStyle(color: C.muted)), TextSpan(text: when(a['dueAt']), style: const TextStyle(fontWeight: FontWeight.w600)), if (sub == null) TextSpan(text: '  ${relative(a['dueAt'])}', style: const TextStyle(color: C.muted))])),
                Text.rich(TextSpan(children: [const TextSpan(text: 'Marks ', style: TextStyle(color: C.muted)), TextSpan(text: mark(a['maxMarks']), style: const TextStyle(fontWeight: FontWeight.w600))])),
                if (a['extended'] == true) Tag('Extended from ${when(a['classDueAt'])}', tone: Tone.blue),
              ]),
              const SizedBox(height: 20),
              if (isCompact(context)) ...[side, main] else Row(crossAxisAlignment: CrossAxisAlignment.start, children: [Expanded(flex: 6, child: main), const SizedBox(width: 20), Expanded(flex: 5, child: side)]),
            ],
          );
        },
      );

  Widget _marks(J a, J s) {
    final cut = s['waived'] == true ? 0 : s['penaltyPct'] as num;
    return Panel(
      title: 'Marks',
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text.rich(TextSpan(children: [TextSpan(text: mark(s['final']), style: const TextStyle(fontSize: 32, height: 1.2, fontWeight: FontWeight.w600)), TextSpan(text: ' / ${mark(a['maxMarks'])}', style: const TextStyle(fontSize: 18, color: C.muted))])),
        if (cut > 0) Text('${mark(s['marks'])} awarded, less ${mark(cut)}% for ${count(s['daysLate'], 'day')} late.', style: const TextStyle(color: C.muted)),
        if (s['waived'] == true && s['penaltyPct'] > 0) const Text('Your teacher waived the late penalty.', style: TextStyle(color: C.muted)),
        const SizedBox(height: 14),
        const Text('Feedback', style: TextStyle(fontWeight: FontWeight.w600)),
        SelectionArea(child: Text('${s['feedback']}'.isEmpty ? 'No written feedback.' : '${s['feedback']}')),
      ]),
    );
  }

  Widget _submitted(J a, J s, Future<void> Function() reload) => Panel(
        title: 'Your work',
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          for (final f in List<J>.from(s['files'])) FileRow(f),
          const SizedBox(height: 4),
          Text('Submitted ${when(s['submittedAt'])}${s['version'] > 1 ? ' (version ${s['version']})' : ''}', style: const TextStyle(color: C.muted)),
          Text(switch (s['timing']) { 'late' => '${count(s['daysLate'], 'day')} late. ${s['waived'] == true ? 'Penalty waived.' : 'Penalty: ${mark(s['penaltyPct'])}%.'}', 'grace' => 'Submitted in the grace period, no penalty.', _ => 'Submitted on time.' }, style: TextStyle(color: s['timing'] == 'late' ? C.red : C.muted)),
          if ('${s['comment']}'.isNotEmpty) Padding(padding: const EdgeInsets.only(top: 8), child: Text('Your comment: ${s['comment']}')),
          if (s['marks'] == null && a['closed'] != true && !replacing) Padding(padding: const EdgeInsets.only(top: 14), child: Align(alignment: Alignment.centerLeft, child: OutlinedButton(onPressed: () => setState(() { comment.text = s['comment'] ?? ''; replacing = true; }), child: const Text('Replace files')))),
        ]),
      );

  Widget _submit(J a, J? sub, Future<void> Function() reload) {
    final types = List<String>.from(a['allowedTypes']), now = a['now'] as J;
    return Panel(
      title: sub == null ? 'Submit your work' : 'Replace your work',
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        if (now['timing'] == 'late' && now['penaltyPct'] > 0) Banner2('The deadline has passed. Submitting now costs ${mark(now['penaltyPct'])}% of your marks.', tone: Tone.red),
        if (now['timing'] == 'grace') Banner2('The deadline has passed, but there is no penalty until ${when(now['graceEndsAt'])}.'),
        if (sub != null) const Banner2('New files replace everything you submitted before, and the submission time changes to now.'),
        Text(types.isEmpty ? 'Most file types are accepted, up to ${session.config['maxFileMb']} MB each.' : 'Accepted: ${types.join(', ')}. Up to ${session.config['maxFileMb']} MB each.', style: const TextStyle(color: C.muted)),
        const SizedBox(height: 12),
        FilePickerBox(files: files, types: types, onChanged: (v) => setState(() => files = v)),
        const SizedBox(height: 16),
        Field('Comment for your teacher', comment, lines: 2, help: 'Optional'),
        Wrap(spacing: 10, runSpacing: 10, children: [
          Act(sub == null ? 'Submit' : 'Replace files', files.isEmpty ? null : () async {
            await api.upload('POST', '/student/assignments/${a['id']}/submit', {'comment': comment.text}, files);
            if (!mounted) return;
            files = []; replacing = false; comment.clear();
            await reload();
            if (mounted) { setState(() {}); toast(context, 'Submitted. Your teacher can now see your work.'); }
          }),
          if (sub != null) TextButton(onPressed: () => setState(() { replacing = false; files = []; }), child: const Text('Keep the old files')),
        ]),
      ]),
    );
  }

  Widget _extension(J a, J? sub, List<J> exts, Future<void> Function() reload) => Panel(
        title: 'Deadline extension',
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          for (final e in exts)
            Padding(
              padding: const EdgeInsets.only(bottom: 14),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Tag(switch (e['status']) { 'approved' => 'Approved until ${when(e['newDueAt'])}', 'declined' => 'Declined', _ => 'Waiting for an answer' }, tone: switch (e['status']) { 'approved' => Tone.green, 'declined' => Tone.red, _ => Tone.amber }),
                const SizedBox(height: 4),
                Text('You asked for ${when(e['requestedDueAt'])}: ${e['reason']}', style: const TextStyle(color: C.muted)),
                if ('${e['note']}'.isNotEmpty) Text('Reply: ${e['note']}'),
              ]),
            ),
          if (sub == null && !exts.any((e) => e['status'] == 'pending')) ...[
            if (exts.isEmpty) const Padding(padding: EdgeInsets.only(bottom: 12), child: Text('If you cannot finish in time, ask your teacher as early as you can.')),
            OutlinedButton(onPressed: () => askMoreTime(a, reload), child: const Text('Ask for more time')),
          ],
        ]),
      );
}

class _NextUp extends StatelessWidget {
  const _NextUp(this.a);
  final J a;
  @override
  Widget build(BuildContext context) {
    final text = Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Text(a['state'] == 'pending' ? 'Next deadline, ${relative(a['dueAt'])}' : studentState(a).$1, style: const TextStyle(color: C.primary, fontWeight: FontWeight.w600)), const SizedBox(height: 4),
      Text('${a['title']}', style: const TextStyle(fontSize: 21, height: 1.3, fontWeight: FontWeight.w600)), const SizedBox(height: 2),
      Text('${a['subjectName']}. Due ${when(a['dueAt'])}. ${mark(a['maxMarks'])} marks.'),
    ]);
    final button = FilledButton(onPressed: () => context.go('/student/assignments/${a['id']}'), child: const Text('Open assignment'));
    return Container(
      margin: const EdgeInsets.only(bottom: 22), padding: const EdgeInsets.all(24), decoration: BoxDecoration(color: C.primarySoft, borderRadius: BorderRadius.circular(12)),
      child: isCompact(context) ? Column(crossAxisAlignment: CrossAxisAlignment.start, children: [text, const SizedBox(height: 16), button]) : Row(children: [Expanded(child: text), const SizedBox(width: 24), button]),
    );
  }
}
