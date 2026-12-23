import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'admin.dart' show fetchList;
import 'api.dart';
import 'format.dart';
import 'platform.dart';
import 'student.dart' show latePolicy;
import 'theme.dart';
import 'widgets.dart';

const _groups = {
  'PDF': ['pdf'], 'Photos (JPG, PNG, WebP)': ['jpg', 'jpeg', 'png', 'webp'], 'Word': ['doc', 'docx'], 'Slides': ['ppt', 'pptx'], 'Spreadsheets': ['xls', 'xlsx', 'csv'], 'Text': ['txt', 'md'],
  'Code': ['c', 'h', 'cpp', 'java', 'py', 'js', 'ts', 'html', 'css', 'sql', 'json', 'xml', 'php', 'dart', 'kt', 'r', 'ipynb'], 'Zip': ['zip'],
};

class AssignmentForm extends StatelessWidget {
  const AssignmentForm({super.key, this.id, this.subjectId});
  final String? id, subjectId;
  @override
  Widget build(BuildContext context) => Load<(List<J>, J?)>(
        skeleton: SkeletonKind.form,
        fetch: () async => (await fetchList('/teacher/classes'), id == null ? null : await api.get('/teacher/assignments/$id') as J),
        builder: (_, d, _) => _Form(classes: d.$1, old: d.$2, subjectId: subjectId),
      );
}

class _Form extends StatefulWidget {
  const _Form({required this.classes, this.old, this.subjectId});
  final List<J> classes;
  final J? old;
  final String? subjectId;
  @override
  State<_Form> createState() => _FormState();
}

class _FormState extends State<_Form> {
  late final J? old = widget.old;
  late final title = TextEditingController(text: old?['title']), instructions = TextEditingController(text: old?['instructions']);
  late final marks = TextEditingController(text: mark(old?['maxMarks'] ?? 20)), grace = TextEditingController(text: mark(old?['graceHours'] ?? 6));
  late final perDay = TextEditingController(text: mark(old?['penaltyPerDay'] ?? 5)), max = TextEditingController(text: mark(old?['maxPenaltyPct'] ?? 25));
  late DateTime? due = old == null ? null : local(old!['dueAt']);
  late bool acceptLate = old?['acceptLate'] ?? true;
  late String? subject = old?['subjectId'] ?? widget.subjectId;
  late List<J> kept = List<J>.from(old?['files'] ?? []);
  late final Set<String> groups = {for (final g in _groups.entries) if (g.value.any(List<String>.from(old?['allowedTypes'] ?? []).contains)) g.key};
  List<PickedFile> files = [];
  String? error;

  @override
  void dispose() {
    for (final controller in [title, instructions, marks, grace, perDay, max]) {
      controller.dispose();
    }
    super.dispose();
  }

  num _n(TextEditingController c) {
    final value = num.tryParse(c.text);
    return value != null && value.isFinite ? value : 0;
  }

  Future<void> save() async {
    setState(() => error = null);
    try {
      if (old == null && !widget.classes.any((c) => (c['subjects'] as List).any((s) => s['id'] == subject))) throw ApiError('Choose a subject.');
      if (title.text.trim().isEmpty) throw ApiError('Give the assignment a title.');
      if (due == null) throw ApiError('Choose a deadline.');
      final r = await api.upload(old == null ? 'POST' : 'PUT', '/teacher/assignments${old == null ? '' : '/${old!['id']}'}', {
        'subjectId': subject, 'title': title.text, 'instructions': instructions.text, 'dueAt': due!.toUtc().toIso8601String(), 'maxMarks': marks.text, 'graceHours': grace.text, 'acceptLate': acceptLate,
        'penaltyPerDay': acceptLate ? perDay.text : 0, 'maxPenaltyPct': acceptLate ? max.text : 0, 'allowedTypes': [for (final g in groups) ..._groups[g]!], 'keepFiles': [for (final f in kept) f['id']],
      }, files);
      if (!mounted) return;
      toast(context, old == null ? 'Assignment created. Students have been notified.' : 'Changes saved.');
      context.go('/teacher/assignments/${r['id']}');
    } catch (e) { if (mounted) setState(() => error = errorText(e)); }
  }

  @override
  Widget build(BuildContext context) {
    final subjects = {for (final c in widget.classes) for (final s in List<J>.from(c['subjects'])) s['id'] as String: '${c['name']}: ${s['name']} (${s['code']})'};
    final back = old == null ? '/teacher/assignments' : '/teacher/assignments/${old!['id']}';
    Widget pair(Widget a, Widget b) => isCompact(context) ? Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [a, b]) : Row(crossAxisAlignment: CrossAxisAlignment.start, children: [Expanded(child: a), const SizedBox(width: 16), Expanded(child: b)]);
    void redraw(String _) => setState(() {});
    return PageBody(
      maxWidth: 760, above: BackLink(old == null ? 'Assignments' : old!['title'], () => context.go(back)), title: old == null ? 'New assignment' : 'Edit assignment',
      children: [
        if (subjects.isEmpty && old == null) Banner2('You need a subject first. Open one of your classes to add it.', action: TextButton(onPressed: () => context.go('/teacher/classes'), child: const Text('Classes'))),
        Panel(
          title: 'Task',
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            if (old == null) Pick<String>('Class and subject', value: subject, options: subjects, onChanged: (v) => setState(() => subject = v)) else Padding(padding: const EdgeInsets.only(bottom: 16), child: Text('${old!['className']}: ${old!['subjectName']}', style: const TextStyle(color: C.muted))),
            Field('Title', title), Field('Instructions', instructions, lines: 5),
            Labelled('Reference material', Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              for (final f in kept) FileRow(f, onRemove: () => setState(() => kept = [...kept]..remove(f))),
              FilePickerBox(files: files, onChanged: (v) => setState(() => files = v), label: 'Add files'),
            ]), help: 'Optional. Students can download these. Text quoted from them is not counted as copying.'),
          ]),
        ),
        Panel(
          title: 'Deadline and marks',
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            pair(DateField('Deadline', value: due, time: true, first: old == null ? DateTime.now() : null, onChanged: (v) => setState(() => due = v)), Field('Maximum marks', marks, number: true)),
            pair(Field('Grace period (hours)', grace, number: true, onChanged: redraw, help: 'No penalty during this time.'), const SizedBox()),
            SwitchListTile(contentPadding: EdgeInsets.zero, title: const Text('Accept late work'), subtitle: const Text('When off, the assignment closes after the grace period.', style: TextStyle(color: C.muted, fontSize: 13)), value: acceptLate, onChanged: (v) => setState(() => acceptLate = v)),
            const SizedBox(height: 12),
            if (acceptLate) pair(Field('Penalty per day late (%)', perDay, number: true, onChanged: redraw), Field('Highest penalty (%)', max, number: true, onChanged: redraw)),
            Container(padding: const EdgeInsets.all(14), decoration: BoxDecoration(color: C.bg, borderRadius: BorderRadius.circular(8)), child: Text('Students will read: ${latePolicy({'graceHours': _n(grace), 'penaltyPerDay': _n(perDay), 'maxPenaltyPct': _n(max), 'acceptLate': acceptLate})}')),
          ]),
        ),
        Panel(
          title: 'Accepted files',
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Wrap(spacing: 8, runSpacing: 8, children: [for (final g in _groups.keys) FilterChip(label: Text(g), selected: groups.contains(g), onSelected: (v) => setState(() { v ? groups.add(g) : groups.remove(g); }))]),
            const SizedBox(height: 10), Text(groups.isEmpty ? 'Nothing selected, so every supported type is accepted.' : 'Only the selected types are accepted.', style: const TextStyle(color: C.muted)),
          ]),
        ),
        if (error != null) Semantics(liveRegion: true, child: Banner2(error!, tone: Tone.red)),
        Wrap(spacing: 10, runSpacing: 8, children: [Act(old == null ? 'Create assignment' : 'Save changes', old == null && subjects.isEmpty ? null : save), TextButton(onPressed: () => context.go(back), child: const Text('Cancel'))]),
      ],
    );
  }
}
