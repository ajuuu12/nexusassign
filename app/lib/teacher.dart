import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'admin.dart' show fetchList;
import 'api.dart';
import 'enrollment.dart';
import 'format.dart';
import 'theme.dart';
import 'visuals.dart';
import 'widgets.dart';

class TeacherOverview extends StatelessWidget {
  const TeacherOverview({super.key});
  @override
  Widget build(BuildContext context) => Load<J>(
        skeleton: SkeletonKind.dashboard,
        fetch: () async => await api.get('/teacher/overview'),
        builder: (context, d, _) {
          final up = List<J>.from(d['upcoming']), grading = List<J>.from(d['grading']);
          final waiting = [
            (d['toGrade'] as int, 'submission to grade', 'submissions to grade', '/teacher/assignments', Icons.grading_outlined, (C.blue, C.blueSoft)),
            (d['requests'] as int, 'extension request to answer', 'extension requests to answer', '/teacher/extensions', Icons.more_time, (C.amber, C.amberSoft)),
            (d['flags'] as int, 'similar pair to review', 'similar pairs to review', '/teacher/similarity', Icons.compare_outlined, (C.red, C.redSoft)),
          ];
          return PageBody(
            title: '${greeting()}, ${'${session.user?['name'] ?? ''}'.split(' ').first}', subtitle: 'Here is what needs your attention today.',
            actions: [OutlinedButton.icon(onPressed: () => context.go('/teacher/classes'), icon: const Icon(Icons.groups_outlined), label: const Text('Manage classes')), FilledButton.icon(onPressed: d['classes'] == 0 ? null : () => context.go('/teacher/assignments/new'), icon: const Icon(Icons.add, size: 18), label: const Text('New assignment'))],
            children: [
              if (d['classes'] == 0) Banner2('Create your first class to add students and assignments.', action: TextButton(onPressed: () => context.go('/teacher/classes'), child: const Text('Create class'))),
              Tiles([Tile(value: '${d['classes']}', label: 'Classes', icon: Icons.groups_outlined, colors: (C.blue, C.blueSoft), onTap: () => context.go('/teacher/classes')), Tile(value: '${d['students'] ?? 0}', label: 'Students', icon: Icons.school_outlined, colors: (C.green, C.soft), onTap: () => context.go('/teacher/students'))]),
              Tiles([for (final (n, one, many, to, icon, tone) in waiting) Tile(value: '$n', label: n == 1 ? one : many, icon: icon, colors: n == 0 ? (C.muted, C.soft) : tone, onTap: () => context.go(to))]),
              Panel(title: 'Upcoming deadlines', padding: const EdgeInsets.only(top: 12), child: up.isEmpty ? const Notice(title: 'No open deadlines', text: 'Assignments that are still running appear here.') : AssignmentTable(up)),
              if (grading.isNotEmpty) Panel(title: 'Ready to grade', padding: const EdgeInsets.only(top: 12), child: AssignmentTable(grading)),
            ],
          );
        },
      );
}

class AssignmentTable extends StatelessWidget {
  const AssignmentTable(this.items, {super.key, this.showClass = true});
  final List<J> items;
  final bool showClass;
  @override
  Widget build(BuildContext context) => DataList(cols: [const Col('Assignment', flex: 5), if (showClass) const Col('Class', flex: 3), const Col('Deadline', flex: 3), const Col('Submitted', flex: 2), const Col('Graded', flex: 2), const Col('Action', flex: 3)], rows: [
        for (final a in items)
          RowItem(onTap: () => context.go('/teacher/assignments/${a['id']}'), [
            Row(crossAxisAlignment: CrossAxisAlignment.start, children: [DateTile(a['dueAt']), const SizedBox(width: 14), Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Two(a['title'], a['subjectName']),
              if (a['flags'] > 0 || a['requests'] > 0) Padding(padding: const EdgeInsets.only(top: 5), child: Wrap(spacing: 6, runSpacing: 4, children: [if (a['flags'] > 0) Tag(count(a['flags'], 'similar pair'), tone: Tone.red), if (a['requests'] > 0) Tag(count(a['requests'], 'request'), tone: Tone.amber)])),
            ]))]),
            if (showClass) Wrap(spacing: 8, runSpacing: 4, children: [Text('${a['className']}'), LevelTag(a['level'])]),
            Two(when(a['dueAt']), relative(a['dueAt'])), Meter(a['submitted'], a['total']), Meter(a['graded'], a['submitted'], color: C.green), TextButton(onPressed: () => context.go('/teacher/assignments/${a['id']}'), child: const Text('View submissions')),
          ]),
      ]);
}

/// First, Second and Third Year batches are kept apart with a switcher.
class LevelSwitch extends StatelessWidget {
  const LevelSwitch({super.key, required this.value, required this.counts, required this.onChanged, this.all = false});
  final int value;
  final Map<int, int> counts;
  final ValueChanged<int> onChanged;
  final bool all;
  @override
  Widget build(BuildContext context) => Wrap(spacing: 8, runSpacing: 8, children: [
        for (final l in [if (all) 0, 1, 2, 3])
          ChoiceChip(
            label: Text('${l == 0 ? 'All years' : levelName(l)}  ${l == 0 ? counts.values.fold(0, (a, b) => a + b) : counts[l] ?? 0}'),
            selected: value == l, selectedColor: l == 0 ? C.primarySoft : C.level(l).$2, side: BorderSide(color: value == l ? (l == 0 ? C.primary : C.level(l).$1) : const Color(0xFFC4CDCA)),
            labelStyle: TextStyle(fontFamily: 'Plex', fontSize: 14, fontWeight: FontWeight.w600, color: value == l ? (l == 0 ? C.primary : C.level(l).$1) : C.ink), padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 10),
            onSelected: (_) => onChanged(l),
          ),
      ]);
}

Map<int, int> _levels(List<J> x) => {for (final l in [1, 2, 3]) l: x.where((c) => c['level'] == l).length};

Future<void> createTeacherClass(BuildContext context, J? year) async {
    final name = TextEditingController();
    int? study;
    J? created;
    try {
      final ok = await showForm(context, title: 'Create class', action: 'Create class', fields: (set) => [
        Text('Academic year: ${year?['name'] ?? ''}'),
        Field('Class name', name, hint: 'BCA 1-A', autofocus: true),
        Pick<int>('Year of study', value: study, options: const {1:'First Year', 2:'Second Year', 3:'Third Year'}, onChanged: (v) => set(() => study = v)),
      ], submit: () async { created = await api.post('/teacher/classes', {'name': name.text, 'level': study}); });
      if (ok && created != null && context.mounted) context.go('/teacher/classes/${created!['id']}');
    } finally { name.dispose(); }
  }
class TeacherClasses extends StatefulWidget {
  const TeacherClasses({super.key});
  @override
  State<TeacherClasses> createState() => _TeacherClassesState();
}

class _TeacherClassesState extends State<TeacherClasses> {
  int level = 0;
  @override
  Widget build(BuildContext context) => Load<(List<J>, J)>(
        fetch: () async => (await fetchList('/teacher/classes'), (await api.get('/teacher/class-setup')) as J),
        builder: (context, data, _) {
          final (all, setup) = data;
          final year = setup['year'] as J?;
          final now = level, shown = all.where((c) => now == 0 || c['level'] == now).toList();
          return PageBody(title: 'Classes', subtitle: 'Create and manage your own classes', actions: [FilledButton.icon(onPressed: year == null ? null : () => createTeacherClass(context, year), icon: const Icon(Icons.add), label: const Text('Create class'))], children: [
            if (year == null) const Banner2('Ask your administrator to activate an academic year before creating a class.'),
            LevelSwitch(all: true, value: now, counts: _levels(all), onChanged: (l) => setState(() => level = l)),
            const SizedBox(height: 16),
            if (shown.isEmpty) Panel(child: Notice(title: now == 0 ? 'No assigned classes' : 'No ${levelName(now)} classes', text: 'Create a class, or ask your administrator to assign an existing class.')),
            for (final c in shown)
              Panel(
                title: c['name'], trailing: TextButton(onPressed: () => context.go('/teacher/classes/${c['id']}'), child: const Text('Manage class')),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text('${count(c['students'], 'student')}, ${c['yearName']}', style: const TextStyle(color: C.muted)), const SizedBox(height: 10),
                  if ((c['subjects'] as List).isEmpty) const Text('You have no subjects in this class yet. Open the class to add one.'),
                  for (final s in List<J>.from(c['subjects'])) Padding(padding: const EdgeInsets.only(top: 4), child: Text('${s['code']}   ${s['name']}')),
                ]),
              ),
          ]);
        },
      );
}

class TeacherStudents extends StatefulWidget {
  const TeacherStudents({super.key});
  @override
  State<TeacherStudents> createState() => _TeacherStudentsState();
}

class _TeacherStudentsState extends State<TeacherStudents> {
  String query = '', selected = '';
  @override
  Widget build(BuildContext context) => Load<(List<J>, J)>(
    fetch: () async => (await fetchList('/teacher/students'), (await api.get('/teacher/class-setup')) as J),
    builder: (context, pair, reload) {
      final (all, setup) = pair;
      final year = setup['year'] as J?;
      final total = all.fold<int>(0, (n, c) => n + (c['students'] as List).length);
      return PageBody(title: 'Students', subtitle: '$total students in your classes', actions: [
        FilledButton.icon(onPressed: year == null ? null : () => createTeacherClass(context, year), icon: const Icon(Icons.add), label: const Text('Create class')),
        OutlinedButton.icon(onPressed: () => context.go('/teacher/classes'), icon: const Icon(Icons.person_add_outlined), label: const Text('Add or manage students')),
      ], children: [
        if (session.config['studentRegistration'] == true) EnrollmentPanel(role: 'teacher', refreshPage: reload),
        Panel(child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          SearchBox(hint: 'Search name, roll or email', onChanged: (v) => setState(() => query = v.trim().toLowerCase())),
          const SizedBox(height: 12),
          Pick<String>('Class', value: selected, options: {'': 'All classes', for (final c in all) '${c['id']}': '${c['name']}'}, onChanged: (v) => setState(() => selected = v ?? '')),
        ])),
        if (year == null) const Banner2('Ask your administrator to activate an academic year first.'),
        if (all.isEmpty) Panel(child: Notice(title: 'No classes yet', text: 'Create your first class to enroll students.', action: FilledButton(onPressed: year == null ? null : () => createTeacherClass(context, year), child: const Text('Create class')))),
        for (final c in all.where((c) => selected.isEmpty || c['id'] == selected))
          Panel(title: '${c['name']}', trailing: TextButton(onPressed: () => context.go('/teacher/classes/${c['id']}'), child: const Text('Manage students')),
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Text('${levelName(c['level'])} · ${c['yearName']} · ${count((c['students'] as List).length, 'student')}', style: const TextStyle(color: C.muted)),
              const SizedBox(height: 12),
              if ((c['students'] as List).isEmpty) const Notice(title: 'No students yet', text: 'Open this class and select Add student.')
              else if (!List<J>.from(c['students']).any((s) => '${s['name']} ${s['email']} ${s['rollNo']}'.toLowerCase().contains(query))) const Notice(title: 'No matching students', text: 'Try a different name, email or roll number.')
              else DataList(cols: const [Col('Name and email', flex: 4), Col('Roll number', flex: 2)], rows: [
                for (final s in List<J>.from(c['students']).where((s) => '${s['name']} ${s['email']} ${s['rollNo']}'.toLowerCase().contains(query)))
                  RowItem([Person(s['name'], s['email']), Text('${s['rollNo']}')]),
              ]),
            ])),
      ]);
    },
  );
}

class TeacherClass extends StatefulWidget {
  const TeacherClass(this.id, {super.key});
  final String id;
  @override
  State<TeacherClass> createState() => _TeacherClassState();
}

class _TeacherClassState extends State<TeacherClass> {
  String get id => widget.id;
  String studentQuery = '';

  Future<void> addStudent(BuildContext context, J cls, Future<void> Function() reload) async {
    final name = TextEditingController(), mail = TextEditingController(), roll = TextEditingController();
    J? created;
    try {
      final ok = await showForm(context, title: 'Add student to ${cls['name']}', action: 'Add student', fields: (_) => [
        const Text('The student is enrolled in this class and receives their own sign-in account.'),
        Field('Full name', name, autofocus: true),
        Field('Email address', mail, help: 'Used for sign-in.'),
        Field('Roll number', roll),
      ], submit: () async {
        created = await api.post('/teacher/classes/$id/students', {'name':name.text, 'email':mail.text, 'rollNo':roll.text});
      });
      if (!ok || created == null || !context.mounted) return;
      final r = created!;
      await showDialog<void>(context: context, barrierDismissible: false, builder: (c) => AlertDialog(
        title: const Text('Student added'),
        content: SelectionArea(child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Text('Share these temporary sign-in details privately. They are shown only once.'),
          const SizedBox(height: 14),
          Two('${r['name']}', '${r['email']}\nPassword: ${r['password']}'),
        ])),
        actions: [
          TextButton(onPressed: () async { await Clipboard.setData(ClipboardData(text: '${r['email']}\n${r['password']}')); if (c.mounted) toast(c, 'Copied.'); }, child: const Text('Copy details')),
          FilledButton(onPressed: () => Navigator.pop(c), child: const Text('Done')),
        ],
      ));
      await reload();
    } finally {
      name.dispose(); mail.dispose(); roll.dispose();
    }
  }

  Future<void> editStudent(BuildContext context, J student, Future<void> Function() reload) async {
    final name = TextEditingController(text: student['name']), roll = TextEditingController(text: student['rollNo']);
    try {
      if (await showForm(context, title: 'Edit student', action: 'Save changes', fields: (_) => [
        Field('Full name', name, autofocus: true),
        Field('Roll number', roll),
        Text('Sign-in email: ${student['email']}', style: const TextStyle(color: C.muted)),
      ], submit: () async => api.put('/teacher/classes/$id/students/${student['id']}', {'name':name.text,'rollNo':roll.text}))) await reload();
    } finally { name.dispose(); roll.dispose(); }
  }

  Future<void> removeStudent(BuildContext context, J student, Future<void> Function() reload) async {
    if (await confirm(context, title: 'Remove ${student['name']} from this class?', text: 'Their sign-in account stays active. Students with submitted work or extension records must be moved by an administrator.', action: 'Remove from class', run: () => api.delete('/teacher/classes/$id/students/${student['id']}'))) await reload();
  }

  Future<void> subject(BuildContext context, J? s, Future<void> Function() reload) async {
    final name = TextEditingController(text: s?['name']), code = TextEditingController(text: s?['code']);
    if (await showForm(context, title: s == null ? 'Add subject' : 'Edit subject', action: s == null ? 'Add subject' : 'Save changes', fields: (_) => [Field('Subject name', name, autofocus: true), Field('Subject code', code, hint: 'BCA-201')], submit: () async {
      final b = {'classId': id, 'name': name.text, 'code': code.text};
      s == null ? await api.post('/teacher/subjects', b) : await api.put('/teacher/subjects/${s['id']}', b);
    })) reload();
  }

  @override
  Widget build(BuildContext context) => Load<J>(
        skeleton: SkeletonKind.detail,
        fetch: () async => await api.get('/teacher/classes/$id'),
        builder: (context, c, reload) {
          final subjects = List<J>.from(c['subjects']), students = List<J>.from(c['students']), work = List<J>.from(c['assignments']);
          final shown = students.where((s) => '${s['name']} ${s['email']} ${s['rollNo']}'.toLowerCase().contains(studentQuery)).toList();
          return PageBody(above: BackLink('Classes', () => context.go('/teacher/classes')), title: c['name'], subtitle: '${levelName(c['level'])}, ${c['yearName']}', actions: [
            if (c['canAddStudents'] == true) FilledButton.icon(onPressed: () => addStudent(context, c, reload), icon: const Icon(Icons.person_add_outlined), label: const Text('Add student')),
          ], children: [
            Panel(title: 'Students (${students.length})', child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              if (students.isNotEmpty) ...[SearchBox(hint: 'Search name, roll or email', onChanged: (v) => setState(() => studentQuery = v.trim().toLowerCase())), const SizedBox(height: 12)],
              if (shown.isEmpty) Notice(title: students.isEmpty ? 'No students yet' : 'No matching students', text: students.isEmpty ? 'Add students to this class to get started.' : 'Try another name or roll number.')
              else DataList(cols: const [Col('Name', flex: 4), Col('Roll number', flex: 2), Col('Submitted', flex: 2)], rows: [
                for (final s in shown) RowItem([Person(s['name'], s['email']), Text('${s['rollNo']}'), Text('${s['submitted']} of ${s['total']}')], menu: c['canAddStudents'] == true ? RowMenu({'Edit student': () => editStudent(context, s, reload), 'Remove from class': () => removeStudent(context, s, reload)}) : null),
              ]),
            ])),

            Panel(
              title: 'Your subjects', padding: const EdgeInsets.only(top: 8), trailing: TextButton.icon(onPressed: () => subject(context, null, reload), icon: const Icon(Icons.add, size: 18), label: const Text('Add subject')),
              child: subjects.isEmpty
                  ? const Notice(title: 'No subjects yet', text: 'Add a subject so you can give assignments to this class.')
                  : DataList(cols: const [Col('Subject', flex: 4), Col('Assignments'), Col('', flex: 3)], rows: [
                      for (final s in subjects)
                        RowItem([Two(s['name'], s['code']), Text('${s['assignments']}'), TextButton(onPressed: () => context.go('/teacher/assignments/new?subject=${s['id']}'), child: const Text('New assignment'))],
                            menu: RowMenu({'Edit': () => subject(context, s, reload), 'Delete subject': () async { if (await confirm(context, title: 'Delete ${s['name']}?', text: 'Only subjects without assignments can be deleted.', action: 'Delete subject', run: () => api.delete('/teacher/subjects/${s['id']}'))) reload(); }})),
                    ]),
            ),
            if (work.isNotEmpty) Panel(title: 'Assignments', padding: const EdgeInsets.only(top: 12), child: AssignmentTable(work, showClass: false)),
          ]);
        },
      );
}

class TeacherAssignments extends StatefulWidget {
  const TeacherAssignments({super.key});
  @override
  State<TeacherAssignments> createState() => _TeacherAssignmentsState();
}

class _TeacherAssignmentsState extends State<TeacherAssignments> {
  int level = 0;
  String q = '';
  @override
  Widget build(BuildContext context) => Load<List<J>>(
        fetch: () => fetchList('/teacher/assignments'),
        builder: (context, all, _) {
          final shown = all.where((a) => (level == 0 || a['level'] == level) && '${a['title']} ${a['subjectName']} ${a['className']}'.toLowerCase().contains(q)).toList();
          return PageBody(title: 'Assignments', subtitle: count(all.length, 'assignment'), actions: [FilledButton.icon(onPressed: () => context.go('/teacher/assignments/new'), icon: const Icon(Icons.add, size: 18), label: const Text('New assignment'))], children: [
            Wrap(spacing: 16, runSpacing: 12, alignment: WrapAlignment.spaceBetween, crossAxisAlignment: WrapCrossAlignment.center, children: [LevelSwitch(all: true, value: level, counts: _levels(all), onChanged: (l) => setState(() => level = l)), SearchBox(hint: 'Search assignments', onChanged: (v) => setState(() => q = v.trim().toLowerCase()))]),
            const SizedBox(height: 16),
            Panel(padding: EdgeInsets.zero, child: shown.isEmpty ? Notice(title: all.isEmpty ? 'No assignments yet' : 'No match', text: all.isEmpty ? 'Create your first assignment. Students are notified straight away.' : 'Try another year or search.') : AssignmentTable(shown)),
          ]);
        },
      );
}

class ExtensionsPage extends StatelessWidget {
  const ExtensionsPage({super.key});

  Future<void> answer(BuildContext context, J e, bool yes, Future<void> Function() reload) async {
    final note = TextEditingController();
    DateTime to = local(e['requestedDueAt']);
    if (await showForm(context, title: yes ? 'Approve for ${e['student']}' : 'Decline request from ${e['student']}', action: yes ? 'Approve' : 'Decline', fields: (set) => [
      if (yes) DateField('New deadline', value: to, time: true, first: local(e['dueAt']), onChanged: (v) => set(() => to = v), help: 'Only for this student. The grace period and penalties count from here.'),
      Field('Message to the student', note, lines: 2, help: 'Optional'),
    ], submit: () => api.post('/teacher/extensions/${e['id']}', {'approve': yes, 'newDueAt': to.toUtc().toIso8601String(), 'note': note.text}))) reload();
  }

  @override
  Widget build(BuildContext context) => Load<List<J>>(
        fetch: () => fetchList('/teacher/extensions'),
        builder: (context, all, reload) {
          final open = all.where((e) => e['status'] == 'pending').toList(), done = all.where((e) => e['status'] != 'pending').toList();
          return PageBody(title: 'Extension requests', subtitle: open.isEmpty ? 'Nothing waiting for an answer' : '${count(open.length, 'request')} waiting for an answer', children: [
            if (all.isEmpty) const Panel(child: Notice(title: 'No requests', text: 'When a student asks for more time, you can answer here.')),
            for (final e in open)
              Panel(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Person('${e['student']}', '${e['rollNo']}, ${e['className']}'), const SizedBox(height: 10),
                  Text('${e['title']}', style: const TextStyle(fontWeight: FontWeight.w500)),
                  Text('Due ${when(e['dueAt'])}. Asks for ${when(e['requestedDueAt'])}.', style: const TextStyle(color: C.muted)), const SizedBox(height: 10),
                  Text('${e['reason']}', style: Theme.of(context).textTheme.bodyLarge), const SizedBox(height: 16),
                  Wrap(spacing: 10, runSpacing: 10, children: [FilledButton(onPressed: () => answer(context, e, true, reload), child: const Text('Approve')), OutlinedButton(onPressed: () => answer(context, e, false, reload), child: const Text('Decline'))]),
                ]),
              ),
            if (done.isNotEmpty)
              Panel(title: 'Answered', padding: const EdgeInsets.only(top: 12), child: DataList(cols: const [Col('Student', flex: 3), Col('Assignment', flex: 4), Col('Answer', flex: 4)], rows: [
                for (final e in done) RowItem([Person(e['student'], e['rollNo']), Text('${e['title']}'), Tag(e['status'] == 'approved' ? 'Approved until ${when(e['newDueAt'])}' : 'Declined', tone: e['status'] == 'approved' ? Tone.green : Tone.neutral)]),
              ])),
          ]);
        },
      );
}
