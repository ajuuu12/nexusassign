import 'package:flutter/material.dart';
import 'api.dart';
import 'theme.dart';
import 'widgets.dart';
import 'visuals.dart';

/// Public signup creates only a pending account. No session is issued.
Future<void> showStudentRegistration(BuildContext context) => _showRegistration(context, teacher: false);
Future<void> showTeacherRegistration(BuildContext context) => _showRegistration(context, teacher: true);

Future<void> _showRegistration(BuildContext context, {required bool teacher}) async {
  final role = teacher ? 'teacher' : 'student';
  final reviewer = teacher ? 'college administrator' : 'class teacher';
  final classes = teacher ? <J>[] : List<J>.from(await api.get('/auth/registration-classes'));
  if (!context.mounted) return;
  if (!teacher && classes.isEmpty) {
    toast(context, 'No classes with an assigned teacher are open for registration. Contact your college.');
    return;
  }
  final name = TextEditingController(), email = TextEditingController(), roll = TextEditingController(), department = TextEditingController();
  final pass = TextEditingController(), repeat = TextEditingController();
  String? classId;
  try {
    final ok = await showForm(context, title: 'Create $role account', action: 'Request approval', fields: (set) => [
      Text(teacher ? 'Enter your own details. Your college administrator must approve your teacher account before you can sign in.' : 'Enter your own details and choose your class. Your class teacher must approve your request before you can sign in.'),
      Field('Full name', name, autofocus: true),
      Field('Gmail or email address', email, help: 'Use your own email address.'),
      if (teacher) Field('Department', department) else ...[
        Field('Roll number', roll),
        Pick<String>('Class', value: classId, options: {for (final c in classes) '${c['id']}': "${c['name']} · ${c['yearName']}"}, onChanged: (v) => set(() => classId = v)),
      ],
      Field('Create NexusAssign password', pass, secret: true, help: 'At least 8 characters. Do not use your Gmail password.'),
      Field('Confirm password', repeat, secret: true),
    ], submit: () async {
      if (!teacher && classId == null) throw ApiError('Choose your class.');
      if (pass.text != repeat.text) throw ApiError('Passwords do not match.');
      await api.post('/auth/$role-signup', {
        'name': name.text, 'email': email.text, 'password': pass.text,
        if (teacher) 'department': department.text else ...{'rollNo': roll.text, 'classId': classId},
      });
    });
    if (ok && context.mounted) await showDialog<void>(context: context, builder: (c) => AlertDialog(
      title: const Text('Request sent'),
      content: Text('Your registration is pending approval by your $reviewer. Once approved, sign in with the email and password you chose.'),
      actions: [FilledButton(onPressed: () => Navigator.pop(c), child: const Text('Done'))],
    ));
  } finally { name.dispose(); email.dispose(); roll.dispose(); department.dispose(); pass.dispose(); repeat.dispose(); }
}

class EnrollmentPanel extends StatelessWidget {
  const EnrollmentPanel({super.key, required this.role, required this.refreshPage});
  final String role;
  final Future<void> Function() refreshPage;
  @override
  Widget build(BuildContext context) => Load<List<J>>(
    skeleton: SkeletonKind.inline, autoRefresh: const Duration(seconds: 30),
    fetch: () async => List<J>.from(await api.get('/$role/enrollments')),
    builder: (context, rows, reload) {
      final teacherRequests = role == 'admin';
      final applicant = teacherRequests ? 'teacher' : 'student';
      Future<void> decide(J u, bool approve) async {
        final ok = await confirm(context,
          title: approve ? "Approve ${u['name']}?" : "Decline ${u['name']}?",
          text: approve ? (teacherRequests ? 'Verify the teacher’s identity, email and employment against college records. Approval grants teacher access. Email ownership has not been independently verified.' : 'Verify the student’s identity, roll number, email and class against college records. Approving grants access to the class. Email ownership has not been independently verified.') : 'This request will be declined and the account will remain inactive.',
          action: approve ? 'Approve' : 'Decline',
          run: () async { await api.post('/$role/enrollments/${u['id']}', {'decision': approve ? 'approve' : 'reject'}); });
        if (ok) { await reload(); await refreshPage(); }
      }
      return Panel(title: '${teacherRequests ? 'Teacher' : 'Student'} approval requests (${rows.length})', trailing: TextButton.icon(onPressed: reload, icon: const Icon(Icons.refresh), label: const Text('Refresh')),
        child: rows.isEmpty ? Notice(title: 'No pending requests', text: 'New $applicant sign-ups appear here for approval.') : Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          Text('Review each $applicant’s details before granting access.', style: const TextStyle(color: C.muted)),
          const SizedBox(height: 12),
          for (final u in rows) Padding(padding: const EdgeInsets.only(bottom: 15), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Person(u['name'], u['email']),
            const SizedBox(height: 5),
            Text(teacherRequests ? "Department: ${u['department'] ?? 'Not set'}" : "Roll: ${u['rollNo']} · Class: ${u['className']}", style: const TextStyle(color: C.muted)),
            const SizedBox(height: 8),
            Wrap(spacing: 8, runSpacing: 8, children: [
              FilledButton.icon(onPressed: () => decide(u,true), icon: const Icon(Icons.check), label: const Text('Approve')),
              OutlinedButton(onPressed: () => decide(u,false), child: const Text('Decline')),
            ]),
            const Divider(),
          ])),
        ]));
    });
}
