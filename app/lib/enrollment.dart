import 'package:flutter/material.dart';
import 'api.dart';
import 'theme.dart';
import 'widgets.dart';
import 'visuals.dart';

/// Public signup creates only a pending student profile. No session is issued.
Future<void> showStudentRegistration(BuildContext context) async {
  final classes = List<J>.from(await api.get('/auth/registration-classes'));
  if (!context.mounted) return;
  if (classes.isEmpty) {
    toast(context, 'No active classes are open for registration. Contact your teacher.');
    return;
  }
  final name = TextEditingController(), email = TextEditingController(), roll = TextEditingController();
  final pass = TextEditingController(), repeat = TextEditingController();
  String? classId;
  try {
    final ok = await showForm(context, title: 'Create student account', action: 'Request approval', fields: (set) => [
      const Text('Enter your own details and choose your class. Your teacher or college administrator must approve your request before you can sign in.'),
      Field('Full name', name, autofocus: true),
      Field('Gmail or email address', email, help: 'Use your own email address.'),
      Field('Roll number', roll),
      Pick<String>('Class', value: classId, options: {for (final c in classes) '${c['id']}': "${c['name']} · ${c['yearName']}"}, onChanged: (v) => set(() => classId = v)),
      Field('Create NexusAssign password', pass, secret: true, help: 'At least 8 characters. Do not use your Gmail password.'),
      Field('Confirm password', repeat, secret: true),
    ], submit: () async {
      if (classId == null) throw ApiError('Choose your class.');
      if (pass.text != repeat.text) throw ApiError('Passwords do not match.');
      await api.post('/auth/student-signup', {'name': name.text, 'email': email.text, 'rollNo': roll.text, 'classId': classId, 'password': pass.text});
    });
    if (ok && context.mounted) await showDialog<void>(context: context, builder: (c) => AlertDialog(
      title: const Text('Request sent'),
      content: const Text('Your registration is pending approval. Contact your teacher to verify your enrollment. Once approved, sign in with the email and password you chose.'),
      actions: [FilledButton(onPressed: () => Navigator.pop(c), child: const Text('Done'))],
    ));
  } finally { name.dispose(); email.dispose(); roll.dispose(); pass.dispose(); repeat.dispose(); }
}

class EnrollmentPanel extends StatelessWidget {
  const EnrollmentPanel({super.key, required this.role, required this.refreshPage});
  final String role;
  final Future<void> Function() refreshPage;
  @override
  Widget build(BuildContext context) => Load<List<J>>(
    skeleton: SkeletonKind.inline,
    fetch: () async => List<J>.from(await api.get('/$role/enrollments')),
    builder: (context, rows, reload) {
      Future<void> decide(J u, bool approve) async {
        final ok = await confirm(context,
          title: approve ? "Approve ${u['name']}?" : "Decline ${u['name']}?",
          text: approve ? 'Verify the student’s identity, roll number, email and class against college records. Approving grants access to the class. Email ownership has not been independently verified.' : 'This request will be declined and the account will remain inactive.',
          action: approve ? 'Approve' : 'Decline',
          run: () async { await api.post('/$role/enrollments/${u['id']}', {'decision': approve ? 'approve' : 'reject'}); });
        if (ok) { await reload(); await refreshPage(); }
      }
      return Panel(title: 'Enrollment requests (${rows.length})', trailing: TextButton.icon(onPressed: reload, icon: const Icon(Icons.refresh), label: const Text('Refresh')),
        child: rows.isEmpty ? const Notice(title: 'No pending requests', text: 'New student sign-ups appear here for approval.') : Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          const Text('Review each student’s details before granting access.', style: TextStyle(color: C.muted)),
          const SizedBox(height: 12),
          for (final u in rows) Padding(padding: const EdgeInsets.only(bottom: 15), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Person(u['name'], u['email']),
            const SizedBox(height: 5),
            Text("Roll: ${u['rollNo']} · Class: ${u['className']}", style: const TextStyle(color: C.muted)),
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
