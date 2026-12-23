import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'api.dart';
import 'enrollment.dart';
import 'credentials.dart';
import 'format.dart';
import 'platform.dart';
import 'theme.dart';
import 'visuals.dart';
import 'widgets.dart';

bool _has(J x, List<String> keys, String q) => q.isEmpty || keys.any((k) => '${x[k] ?? ''}'.toLowerCase().contains(q));

class AdminOverview extends StatelessWidget {
  const AdminOverview({super.key});
  @override
  Widget build(BuildContext context) => Load<J>(
        skeleton: SkeletonKind.dashboard, autoRefresh: const Duration(seconds: 30),
        fetch: () async => await api.get('/admin/overview'),
        builder: (context, d, _) {
          final n = d['counts'] as J, a = d['attention'] as J;
          final todo = [
            if (a['noActiveYear'] == true) ('No academic year is active, so teachers cannot see their classes.', 'Set the active year', '/admin/years'),
            if (a['classesWithoutTeacher'] > 0) ('${count(a['classesWithoutTeacher'], 'class has', 'classes have')} no teacher.', 'Open classes', '/admin/classes'),
            if (a['subjectsWithoutTeacher'] > 0) ('${count(a['subjectsWithoutTeacher'], 'subject has', 'subjects have')} no teacher.', 'Open subjects', '/admin/subjects'),
            if (a['studentsWithoutClass'] > 0) ('${count(a['studentsWithoutClass'], 'student is', 'students are')} not in a class.', 'Open students', '/admin/students'),
          ];
          final levels = List<J>.from(d['levels']), top = levels.fold<num>(1, (m, l) => l['students'] > m ? l['students'] : m);
          final years = Panel(title: 'Students by year', child: Column(children: [
            for (final l in levels)
              Padding(padding: const EdgeInsets.symmetric(vertical: 10), child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                Wrap(alignment: WrapAlignment.spaceBetween, spacing: 8, children: [Text(levelName(l['level']), style: const TextStyle(fontWeight: FontWeight.w600)), Text('${count(l['students'], 'student')} in ${count(l['classes'], 'class', 'classes')}', style: const TextStyle(color: C.muted))]),
                const SizedBox(height: 8), Bar(l['students'] / top, color: C.level(l['level']).$1.withValues(alpha: .75), height: 10),
              ])),
          ]));
          Widget line(IconData icon, String label, String value) => Padding(padding: const EdgeInsets.symmetric(vertical: 10), child: Row(children: [Icon(icon, size: 20, color: C.muted), const SizedBox(width: 12), Expanded(child: Text(label)), Text(value, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w600))]));
          final work = Panel(title: 'Coursework', child: Column(children: [line(Icons.assignment_outlined, 'Assignments given', '${n['assignments']}'), const Divider(height: 1), line(Icons.upload_file, 'Submissions received', '${n['submissions']}')]));
          return PageBody(title: '${greeting()}, ${'${session.user?['name'] ?? ''}'.split(' ').first}', subtitle: d['year'] == null ? 'No active academic year' : 'Academic year ${d['year']}', children: [
            for (final (text, label, to) in todo) Banner2(text, action: TextButton(onPressed: () => context.go(to), child: Text(label))),
            Tiles([
              for (final (label, key, icon, tone) in const [('Students', 'students', Icons.school_outlined, (C.blue, C.blueSoft)), ('Teachers', 'teachers', Icons.person_outline, (C.plum, C.plumSoft)), ('Classes', 'classes', Icons.groups_outlined, (C.green, C.greenSoft)), ('Subjects', 'subjects', Icons.menu_book_outlined, (C.amber, C.amberSoft))])
                Tile(value: '${n[key]}', label: label, icon: icon, colors: tone, onTap: () => context.go('/admin/$key')),
            ]),
            if (isCompact(context)) ...[years, work] else Row(crossAxisAlignment: CrossAxisAlignment.start, children: [Expanded(flex: 3, child: years), const SizedBox(width: 20), Expanded(flex: 2, child: work)]),
          ]);
        },
      );
}

/// Students and teachers share one screen.
class PeoplePage extends StatefulWidget {
  const PeoplePage(this.role, {super.key});
  final String role;
  @override
  State<PeoplePage> createState() => _PeoplePageState();
}

class _PeoplePageState extends State<PeoplePage> {
  String q = '';
  String cls = '';
  String status = 'current';
  bool get student => widget.role == 'student';

  Future<void> edit(J? u, List<J> classes, Future<void> Function() reload) async {
    final name = TextEditingController(text: u?['name']), email = TextEditingController(text: u?['email']), roll = TextEditingController(text: u?['rollNo']), dept = TextEditingController(text: u?['department']), pass = TextEditingController(text: u == null ? generatePassword() : null);
    String? classId = u?['classId'] ?? (cls.isEmpty || cls == 'none' ? null : cls);
    bool active = u?['active'] ?? true;
    J? made;
    final ok = await showForm(context, title: u == null ? 'Add ${widget.role}' : 'Edit ${widget.role}', action: u == null ? 'Add ${widget.role}' : 'Save changes', fields: (set) => [
      Field('Full name', name, autofocus: true),
      Field('Email', email, help: 'Used to sign in.'),
      if (student) Field('Roll number', roll),
      if (student) Pick<String>('Class', value: classId ?? '', options: {'': 'No class yet', for (final c in classes) c['id']: '${c['name']} (${levelName(c['level'])}, ${c['yearName']})'}, onChanged: (v) => set(() => classId = v)),
      if (!student) Field('Department', dept, help: 'Optional'),
      if (u == null) InitialPassword(pass),
      if (u != null) SwitchListTile(contentPadding: EdgeInsets.zero, title: const Text('Account active'), subtitle: const Text('Inactive people cannot sign in.', style: TextStyle(color: C.muted, fontSize: 13)), value: active, onChanged: (v) => set(() => active = v)),
    ], submit: () async {
      final body = {'role': widget.role, 'name': name.text, 'email': email.text, 'rollNo': roll.text, 'classId': classId, 'department': dept.text, 'active': active, if (pass.text.isNotEmpty) 'password': pass.text};
      if (u == null) { made = await api.post('/admin/users', body); } else { await api.put('/admin/users/${u['id']}', body); }
    });
    if (!ok) return;
    await Future.wait([reload(), if (mounted && made != null) showPasswords(context, [{'name': name.text.trim(), ...made!}])]);
  }

  Future<void> import(List<J> classes, Future<void> Function() reload) async {
    String? classId = cls.isEmpty || cls == 'none' ? null : cls;
    final text = TextEditingController();
    List<J> made = [];
    final ok = await showForm(context, title: 'Import students', action: 'Import students', fields: (set) => [
      Pick<String>('Class', value: classId, options: {for (final c in classes) c['id']: '${c['name']} (${c['yearName']})'}, onChanged: (v) => set(() => classId = v)),
      Field('Student list', text, lines: 7, hint: '2026BCA010, Amrit Kaur, amrit@college.edu', help: 'One student per line: roll number, name, email. You can paste straight from a spreadsheet.'),
      Align(alignment: Alignment.centerLeft, child: TextButton.icon(icon: const Icon(Icons.upload_file, size: 18), label: const Text('Load a CSV file'), onPressed: () async {
        final f = await pickFiles(types: const ['csv', 'txt'], multiple: false);
        if (f.isNotEmpty) text.text = utf8.decode(f.first.bytes, allowMalformed: true).replaceFirst('\ufeff', '');
      })),
    ], submit: () async { made = List<J>.from((await api.post('/admin/students/import', {'classId': classId, 'text': text.text}))['created']); });
    if (!ok) return;
    await Future.wait([reload(), if (mounted) showPasswords(context, made)]);
  }

  @override
  Widget build(BuildContext context) => Load<(List<J>, List<J>)>(
        autoRefresh: const Duration(seconds: 30),
        fetch: () async { final r = await Future.wait([fetchList('/admin/users?role=${widget.role}'), fetchList('/admin/classes')]); return (r[0], r[1]); },
        builder: (context, data, reload) {
          final (all, classes) = data;
          final current = all.where((u) => u['active'] == true && (!student || u['classId'] != null)).length;
          bool selectedStatus(J u) {
            if (u['enrollmentStatus'] == 'pending') return false;
            return switch (status) {
              'current' => u['active'] == true && (!student || u['classId'] != null),
              'unassigned' => u['active'] == true && u['classId'] == null,
              'inactive' => u['active'] != true && u['enrollmentStatus'] != 'rejected',
              'declined' => u['enrollmentStatus'] == 'rejected',
              _ => true,
            };
          }
          final shown = all.where((u) => selectedStatus(u) && _has(u, const ['name', 'email', 'rollNo', 'department', 'className'], q) && (cls.isEmpty || (cls == 'none' ? u['classId'] == null : u['classId'] == cls))).toList();
          Widget menu(J u) => RowMenu({
                if (u['enrollmentStatus'] != 'rejected') 'Edit': () => edit(u, classes, reload),
                if (u['enrollmentStatus'] != 'rejected') 'Reset password': () async {
                  J? r;
                  if (await showForm(context, title: 'Reset password for ${u['name']}?', action: 'Reset password', fields: (_) => [const Text('A new temporary password is created and the person is signed out everywhere.'), const SizedBox(height: 8)], submit: () async => r = await api.post('/admin/users/${u['id']}/reset-password')) && context.mounted) await showPasswords(context, [{'name': u['name'], ...r!}]);
                },
                'Delete ${widget.role}': () async {
                  if (await confirm(context, title: 'Delete ${u['name']}?', text: student ? 'All of this student\'s submissions, marks and requests are deleted too. To only block sign-in, edit the student and switch the account off.' : 'This cannot be undone.', action: 'Delete ${widget.role}', run: () => api.delete('/admin/users/${u['id']}'))) reload();
                },
              });
          return PageBody(
            title: student ? 'Students' : 'Teachers', subtitle: '$current active ${student ? 'enrolled students' : 'teachers'}',
            actions: [IconButton(onPressed: reload, tooltip: 'Refresh roster', icon: const Icon(Icons.refresh)), if (student) OutlinedButton(onPressed: classes.isEmpty ? null : () => import(classes, reload), child: const Text('Import list')), FilledButton.icon(onPressed: () => edit(null, classes, reload), icon: const Icon(Icons.add, size: 18), label: Text('Add ${widget.role}'))],
            children: [
              if (!student && session.config['teacherRegistration'] == true) EnrollmentPanel(role: 'admin', refreshPage: reload),
              Wrap(spacing: 12, runSpacing: 12, children: [
                SearchBox(hint: student ? 'Name, email or roll number' : 'Search by name or email', onChanged: (v) => setState(() => q = v.trim().toLowerCase())),
                SizedBox(width: isCompact(context) ? double.infinity : 230, child: _Filter(value: status, options: {'current': student ? 'Enrolled students' : 'Active teachers', if (student) 'unassigned': 'Unassigned students', 'inactive': 'Inactive / removed', 'declined': 'Declined requests', 'all': 'All account records'}, onChanged: (v) => setState(() {status = v; cls = ''; }))),
                if (student) SizedBox(width: isCompact(context) ? double.infinity : 230, child: _Filter(value: cls, options: {'': 'All classes', for (final c in classes) c['id']: c['name'], 'none': 'No class'}, onChanged: (v) => setState(() => cls = v))),
              ]),
              const SizedBox(height: 16),
              Panel(
                padding: EdgeInsets.zero,
                child: shown.isEmpty
                    ? Notice(title: all.isEmpty ? 'No ${widget.role}s yet' : 'No match', text: all.isEmpty ? 'Add the first ${widget.role} to get started.' : 'Try a different search or filter.')
                    : DataList(
                        cols: student ? const [Col('Name', flex: 4), Col('Roll number'), Col('Class', flex: 3), Col('Status')] : const [Col('Name', flex: 3), Col('Department'), Col('Teaches', flex: 4), Col('Status')],
                        rows: [
                          for (final u in shown)
                            RowItem(menu: menu(u), [
                              Person(u['name'], u['email']),
                              if (student) ...[Text('${u['rollNo']}'), u['classId'] == null ? const Text('No class', style: TextStyle(color: C.amber)) : Wrap(spacing: 8, runSpacing: 4, children: [Text('${u['className']}'), LevelTag(u['level'])])]
                              else ...[Text('${u['department'] ?? ''}'.isEmpty ? 'Not set' : '${u['department']}'), Text((u['subjects'] as List).isEmpty ? 'No subjects yet' : (u['subjects'] as List).join(', '))],
                              Tag(u['enrollmentStatus'] == 'rejected' ? 'Declined' : u['active'] == true ? (student && u['classId'] == null ? 'Unassigned' : 'Active') : student && u['classId'] == null ? 'Removed / inactive' : 'Inactive', tone: u['active'] == true ? Tone.green : Tone.neutral),
                            ]),
                        ],
                      ),
              ),
            ],
          );
        },
      );
}

class _Filter extends StatelessWidget {
  const _Filter({required this.value, required this.options, required this.onChanged});
  final String value;
  final Map<String, String> options;
  final ValueChanged<String> onChanged;
  @override
  Widget build(BuildContext context) => DropdownButtonFormField<String>(
        initialValue: options.containsKey(value) ? value : '', isExpanded: true, onChanged: (v) => onChanged(v ?? ''), dropdownColor: C.surface, borderRadius: BorderRadius.circular(8),
        style: const TextStyle(fontFamily: 'Plex', fontSize: 14, color: C.ink),
        items: [for (final e in options.entries) DropdownMenuItem(value: e.key, child: Text(e.value, overflow: TextOverflow.ellipsis))],
      );
}

class ClassesPage extends StatelessWidget {
  const ClassesPage({super.key});

  Future<void> edit(BuildContext context, J? c, List<J> years, List<J> teachers, Future<void> Function() reload) async {
    final name = TextEditingController(text: c?['name']);
    int? level = c?['level'];
    String? year = c?['yearId'] ?? years.where((y) => y['active'] == true).firstOrNull?['id'];
    final picked = <String>{...List<String>.from(c?['teacherIds'] ?? [])};
    if (await showForm(context, title: c == null ? 'Add class' : 'Edit class', action: c == null ? 'Add class' : 'Save changes', fields: (set) => [
      Field('Class name', name, hint: 'BCA 1-A', autofocus: true),
      Pick<int>('Year of study', value: level, options: const {1: 'First Year', 2: 'Second Year', 3: 'Third Year'}, onChanged: (v) => set(() => level = v)),
      Pick<String>('Academic year', value: year, options: {for (final y in years) y['id']: y['active'] == true ? '${y['name']} (active)' : '${y['name']}'}, onChanged: (v) => set(() => year = v)),
      Labelled('Teachers', Wrap(spacing: 8, runSpacing: 8, children: [
        if (teachers.isEmpty) const Text('Add teachers first.', style: TextStyle(color: C.muted)),
        for (final t in teachers.where((t) => t['active'] == true || picked.contains(t['id']))) FilterChip(label: Text('${t['name']}'), selected: picked.contains(t['id']), onSelected: (v) => set(() { v ? picked.add(t['id']) : picked.remove(t['id']); })),
      ]), help: 'They can open this class and add subjects to it.'),
    ], submit: () async {
      final body = {'name': name.text, 'level': level, 'yearId': year, 'teacherIds': picked.toList()};
      c == null ? await api.post('/admin/classes', body) : await api.put('/admin/classes/${c['id']}', body);
    })) reload();
  }

  @override
  Widget build(BuildContext context) => Load<List<List<J>>>(
        autoRefresh: const Duration(seconds: 30),
        fetch: () => Future.wait([fetchList('/admin/classes'), fetchList('/admin/years'), fetchList('/admin/users?role=teacher')]),
        builder: (context, d, reload) {
          final [classes, years, teachers] = d;
          return PageBody(
            title: 'Classes', subtitle: 'Batches in each year of study',
            actions: [FilledButton.icon(onPressed: years.isEmpty ? null : () => edit(context, null, years, teachers, reload), icon: const Icon(Icons.add, size: 18), label: const Text('Add class'))],
            children: [
              if (years.isEmpty) Banner2('Create an academic year before adding classes.', action: TextButton(onPressed: () => context.go('/admin/years'), child: const Text('Academic years'))),
              Panel(
                padding: EdgeInsets.zero,
                child: classes.isEmpty
                    ? const Notice(title: 'No classes yet', text: 'A class is one batch, such as BCA 1-A.')
                    : DataList(cols: const [Col('Class', flex: 4), Col('Year of study', flex: 3), Col('Teachers', flex: 5), Col('Students'), Col('Subjects')], rows: [
                        for (final c in classes)
                          RowItem([
                            Two(c['name'], c['yearName']), LevelTag(c['level']),
                            (c['teachers'] as List).isEmpty ? const Text('None assigned', style: TextStyle(color: C.amber)) : Text((c['teachers'] as List).join(', ')), Text('${c['students']}'), Text('${c['subjects']}'),
                          ], menu: RowMenu({
                            'Edit': () => edit(context, c, years, teachers, reload),
                            'Delete class': () async { if (await confirm(context, title: 'Delete ${c['name']}?', text: 'Only empty classes can be deleted.', action: 'Delete class', run: () => api.delete('/admin/classes/${c['id']}'))) reload(); },
                          })),
                      ]),
              ),
            ],
          );
        },
      );
}

class SubjectsPage extends StatefulWidget {
  const SubjectsPage({super.key});
  @override
  State<SubjectsPage> createState() => _SubjectsPageState();
}

class _SubjectsPageState extends State<SubjectsPage> {
  String q = '';
  Future<void> edit(J? s, List<J> classes, List<J> teachers, Future<void> Function() reload) async {
    final name = TextEditingController(text: s?['name']), code = TextEditingController(text: s?['code']);
    String? classId = s?['classId'], teacher = s?['teacherId'];
    if (await showForm(context, title: s == null ? 'Add subject' : 'Edit subject', action: s == null ? 'Add subject' : 'Save changes', fields: (set) => [
      Field('Subject name', name, autofocus: true),
      Field('Subject code', code, hint: 'BCA-201'),
      Pick<String>('Class', value: classId, options: {for (final c in classes) c['id']: '${c['name']} (${c['yearName']})'}, onChanged: (v) => set(() => classId = v)),
      Pick<String>('Teacher', value: teacher ?? '', options: {'': 'Not assigned yet', for (final t in teachers.where((t) => t['active'] == true || t['id'] == teacher)) t['id']: t['name']}, onChanged: (v) => set(() => teacher = v == '' ? null : v), help: 'The teacher also gets access to the class.'),
    ], submit: () async {
      final body = {'name': name.text, 'code': code.text, 'classId': classId, 'teacherId': teacher};
      s == null ? await api.post('/admin/subjects', body) : await api.put('/admin/subjects/${s['id']}', body);
    })) reload();
  }

  @override
  Widget build(BuildContext context) => Load<List<List<J>>>(
        fetch: () => Future.wait([fetchList('/admin/subjects'), fetchList('/admin/classes'), fetchList('/admin/users?role=teacher')]),
        builder: (context, d, reload) {
          final [all, classes, teachers] = d;
          final shown = all.where((s) => _has(s, const ['name', 'code', 'className', 'teacherName'], q)).toList();
          return PageBody(
            title: 'Subjects', subtitle: count(all.length, 'subject'),
            actions: [FilledButton.icon(onPressed: classes.isEmpty ? null : () => edit(null, classes, teachers, reload), icon: const Icon(Icons.add, size: 18), label: const Text('Add subject'))],
            children: [
              if (classes.isEmpty) const Banner2('Add a class before adding subjects.'),
              Align(alignment: Alignment.centerLeft, child: SearchBox(hint: 'Search subjects', onChanged: (v) => setState(() => q = v.trim().toLowerCase()))),
              const SizedBox(height: 16),
              Panel(
                padding: EdgeInsets.zero,
                child: shown.isEmpty
                    ? Notice(title: all.isEmpty ? 'No subjects yet' : 'No match', text: all.isEmpty ? 'Subjects connect a class with a teacher.' : 'Try a different search.')
                    : DataList(cols: const [Col('Subject', flex: 4), Col('Class', flex: 3), Col('Teacher', flex: 2), Col('Assignments')], rows: [
                        for (final s in shown)
                          RowItem([
                            Two(s['name'], s['code']), Wrap(spacing: 8, runSpacing: 4, children: [Text('${s['className']}'), LevelTag(s['level'])]),
                            '${s['teacherName']}'.isEmpty ? const Text('Not assigned', style: TextStyle(color: C.amber)) : Text('${s['teacherName']}'), Text('${s['assignments']}'),
                          ], menu: RowMenu({
                            'Edit': () => edit(s, classes, teachers, reload),
                            'Delete subject': () async { if (await confirm(context, title: 'Delete ${s['name']}?', text: 'Only subjects without assignments can be deleted.', action: 'Delete subject', run: () => api.delete('/admin/subjects/${s['id']}'))) reload(); },
                          })),
                      ]),
              ),
            ],
          );
        },
      );
}

class YearsPage extends StatelessWidget {
  const YearsPage({super.key});
  Future<void> edit(BuildContext context, J? y, Future<void> Function() reload) async {
    final name = TextEditingController(text: y?['name']);
    DateTime? a = y == null ? null : local(y['startsOn']), b = y == null ? null : local(y['endsOn']);
    bool active = y?['active'] ?? true;
    if (await showForm(context, title: y == null ? 'Add academic year' : 'Edit academic year', action: y == null ? 'Add academic year' : 'Save changes', fields: (set) => [
      Field('Name', name, hint: '2026-27', autofocus: true),
      DateField('Start date', value: a, onChanged: (v) => set(() => a = v)),
      DateField('End date', value: b, onChanged: (v) => set(() => b = v)),
      SwitchListTile(contentPadding: EdgeInsets.zero, title: const Text('Active year'), subtitle: const Text('Teachers see the classes of the active year. Only one year can be active.', style: TextStyle(color: C.muted, fontSize: 13)), value: active, onChanged: (v) => set(() => active = v)),
    ], submit: () async {
      if (a == null || b == null) throw ApiError('Choose a start date and an end date.');
      final body = {'name': name.text, 'startsOn': a!.toUtc().toIso8601String(), 'endsOn': b!.toUtc().toIso8601String(), 'active': active};
      y == null ? await api.post('/admin/years', body) : await api.put('/admin/years/${y['id']}', body);
    })) reload();
  }

  @override
  Widget build(BuildContext context) => Load<List<J>>(
        fetch: () => fetchList('/admin/years'),
        builder: (context, years, reload) => PageBody(
          title: 'Academic years', actions: [FilledButton.icon(onPressed: () => edit(context, null, reload), icon: const Icon(Icons.add, size: 18), label: const Text('Add academic year'))],
          children: [
            Panel(
              padding: EdgeInsets.zero,
              child: years.isEmpty
                  ? const Notice(title: 'No academic years yet', text: 'Start here: add the current year, then its classes.')
                  : DataList(cols: const [Col('Name'), Col('Dates', flex: 3), Col('Classes'), Col('Status')], rows: [
                      for (final y in years)
                        RowItem([
                          Text('${y['name']}', style: const TextStyle(fontWeight: FontWeight.w600)), Text('${day(y['startsOn'])} to ${day(y['endsOn'])}'), Text('${y['classes']}'), Tag(y['active'] == true ? 'Active' : 'Not active', tone: y['active'] == true ? Tone.green : Tone.neutral),
                        ], menu: RowMenu({
                          'Edit': () => edit(context, y, reload),
                          'Delete academic year': () async { if (await confirm(context, title: 'Delete ${y['name']}?', text: 'Only years without classes can be deleted.', action: 'Delete year', run: () => api.delete('/admin/years/${y['id']}'))) reload(); },
                        })),
                    ]),
            ),
          ],
        ),
      );
}
