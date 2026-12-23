import 'package:flutter/material.dart';
import 'api.dart';
import 'enrollment.dart';
import 'shell.dart';
import 'theme.dart';
import 'visuals.dart';
import 'widgets.dart';

class LoginPage extends StatefulWidget {
  const LoginPage({super.key, this.forAssignment = false});
  final bool forAssignment;
  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final email = TextEditingController(), pass = TextEditingController();
  String? error;
  bool busy = false;

  @override
  void dispose() {
    email.dispose();
    pass.dispose();
    super.dispose();
  }

  Future<void> go() async {
    if (busy) return;
    if (email.text.trim().isEmpty || pass.text.isEmpty) return setState(() => error = 'Enter your email and password.');
    setState(() { busy = true; error = null; });
    try { await session.signIn(email.text.trim(), pass.text); } catch (e) { if (mounted) setState(() => error = errorText(e)); }
    if (mounted) setState(() => busy = false);
  }

  void demo(String mail) { email.text = mail; pass.text = 'demo1234'; go(); }

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.sizeOf(context).width >= 1000;
    return Scaffold(
      backgroundColor: C.surface,
      body: wide ? Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [Expanded(flex: 11, child: _welcome()), Expanded(flex: 9, child: _form(context, false))]) : _form(context, true),
    );
  }

  Widget _welcome() => ColoredBox(
        color: C.side,
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(40),
            child: const Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
              PaperArt(), SizedBox(height: 24),
              SizedBox(width: 440, child: Text('Assignments, deadlines and marks for your college.', style: TextStyle(fontSize: 30, height: 1.25, fontWeight: FontWeight.w600, letterSpacing: -.5))), SizedBox(height: 10),
              SizedBox(width: 440, child: Text('Teachers set and mark work, students hand it in, and everyone sees the same deadlines.', style: TextStyle(fontSize: 16, height: 1.5, color: C.muted))),
            ]),
          ),
        ),
      );

  Widget _form(BuildContext context, bool narrow) => Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(28),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 380),
            child: AutofillGroup(
              child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                const Wordmark(size: 21), const SizedBox(height: 32),
                Semantics(header: true, child: const Text('Sign in', style: TextStyle(fontSize: 28, height: 1.2, fontWeight: FontWeight.w600, letterSpacing: -.4))), const SizedBox(height: 6),
                Text(widget.forAssignment ? 'Sign in with your student account to open the shared assignment.' : 'Use your approved email and password.', style: const TextStyle(color: C.muted)), const SizedBox(height: 26),
                if (session.expired) const Banner2('Your session has ended. Please sign in again.'),
                Field('Email', email, autofill: const [AutofillHints.username], onSubmit: go),
                Field('Password', pass, secret: true, autofill: const [AutofillHints.password], onSubmit: go),
                if (error != null) Semantics(liveRegion: true, child: Banner2(error!, tone: Tone.red)),
                const SizedBox(height: 4),
                FilledButton(onPressed: busy ? null : go, style: FilledButton.styleFrom(minimumSize: const Size(44, 50)), child: Text(busy ? 'Signing in' : 'Sign in')), const SizedBox(height: 14),
                if (session.config['studentRegistration'] == true) ...[
                  Act('Create student account', () => showStudentRegistration(context), primary: false, icon: Icons.person_add_outlined),
                  const SizedBox(height: 8),
                ],
                if (session.config['teacherRegistration'] == true) ...[
                  Act('Create teacher account', () => showTeacherRegistration(context), primary: false, icon: Icons.badge_outlined),
                  const SizedBox(height: 8),
                ],
                Text('Forgotten your password? Ask your college administrator to reset it.', style: Theme.of(context).textTheme.bodySmall),
                if (session.config['demo'] == true) ...[
                  const Padding(padding: EdgeInsets.symmetric(vertical: 24), child: Divider(height: 1)),
                  const Text('Explore the demo college as', style: TextStyle(color: C.muted)), const SizedBox(height: 10),
                  Row(children: [
                    for (final (i, (label, mail)) in const [('Admin', 'admin@nexus.edu'), ('Teacher', 'teacher@nexus.edu'), ('Student', 'student@nexus.edu')].indexed) ...[
                      if (i > 0) const SizedBox(width: 10),
                      Expanded(child: OutlinedButton(onPressed: busy ? null : () => demo(mail), style: OutlinedButton.styleFrom(padding: EdgeInsets.zero), child: Text(label))),
                    ],
                  ]),
                ],
              ]),
            ),
          ),
        ),
      );
}
