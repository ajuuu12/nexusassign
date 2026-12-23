import 'package:flutter/material.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_web_plugins/url_strategy.dart';
import 'package:go_router/go_router.dart';
import 'admin.dart';
import 'api.dart';
import 'login.dart';
import 'shell.dart';
import 'student.dart';
import 'teacher.dart';
import 'teacher_form.dart';
import 'teacher_review.dart';
import 'theme.dart';
import 'widgets.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SemanticsBinding.instance.ensureSemantics(); // screen readers work without an opt-in step
  usePathUrlStrategy();
  session.start();
  runApp(const NexusApp());
}

GoRoute _page(String path, Widget Function(GoRouterState s) build) =>
    GoRoute(path: path, pageBuilder: (_, s) => NoTransitionPage(key: ValueKey(s.uri.toString()), child: build(s)));

// Only a local student-assignment path may survive sign-in. Never redirect
// to an arbitrary URL or expose assignment content without the student's auth.
String? _studentAssignmentTarget(String? path) =>
    path != null && RegExp(r'^/student/assignments/[a-zA-Z0-9_-]{1,128}$').hasMatch(path) ? path : null;

final _router = GoRouter(
  refreshListenable: session,
  redirect: (_, s) {
    if (!session.ready) return null;
    final at = s.uri.path, role = session.role;
    if (role.isEmpty) {
      if (at == '/login') return null;
      final next = _studentAssignmentTarget(at);
      return next == null ? '/login' : Uri(path: '/login', queryParameters: {'next': next}).toString();
    }
    if (at == '/login' && role == 'student') {
      final next = _studentAssignmentTarget(s.uri.queryParameters['next']);
      if (next != null) return next;
    }
    return at == '/$role' || at.startsWith('/$role/') ? null : '/$role';
  },
  errorBuilder: (c, _) => Scaffold(body: Center(child: Notice(title: 'Page not found', text: 'This address does not exist.', action: FilledButton(onPressed: () => c.go('/${session.role}'), child: const Text('Go to the start page'))))),
  routes: [
    GoRoute(path: '/', builder: (_, _) => const SizedBox()),
    _page('/login', (s) => LoginPage(forAssignment: _studentAssignmentTarget(s.uri.queryParameters['next']) != null)),
    ShellRoute(
      pageBuilder: (_, s, child) => NoTransitionPage(child: ListenableBuilder(listenable: session, builder: (_, _) => Shell(path: s.uri.path, child: child))),
      routes: [
        _page('/admin', (_) => const AdminOverview()),
        _page('/admin/students', (_) => const PeoplePage('student')),
        _page('/admin/teachers', (_) => const PeoplePage('teacher')),
        _page('/admin/classes', (_) => const ClassesPage()),
        _page('/admin/subjects', (_) => const SubjectsPage()),
        _page('/admin/years', (_) => const YearsPage()),
        _page('/teacher', (_) => const TeacherOverview()),
        _page('/teacher/students', (_) => const TeacherStudents()),
        _page('/teacher/classes', (s) {
          final level = int.tryParse(s.uri.queryParameters['year'] ?? '');
          return TeacherClasses(initialLevel: const [1, 2, 3].contains(level) ? level : null);
        }),
        _page('/teacher/classes/:id', (s) => TeacherClass(s.pathParameters['id']!)),
        _page('/teacher/assignments', (_) => const TeacherAssignments()),
        _page('/teacher/assignments/new', (s) => AssignmentForm(subjectId: s.uri.queryParameters['subject'])),
        _page('/teacher/assignments/:id', (s) => AssignmentPage(s.pathParameters['id']!, tab: s.uri.queryParameters['tab'])),
        _page('/teacher/assignments/:id/edit', (s) => AssignmentForm(id: s.pathParameters['id'])),
        _page('/teacher/assignments/:id/student/:student', (s) => GradePage(s.pathParameters['id']!, s.pathParameters['student']!)),
        _page('/teacher/extensions', (_) => const ExtensionsPage()),
        _page('/teacher/similarity', (_) => const SimilarityPage()),
        _page('/teacher/similarity/:id', (s) => ComparePage(s.pathParameters['id']!)),
        _page('/student', (_) => const StudentHome()),
        _page('/student/marks', (_) => const MarksPage()),
        _page('/student/assignments/:id', (s) => StudentAssignment(s.pathParameters['id']!)),
      ],
    ),
  ],
);

class NexusApp extends StatelessWidget {
  const NexusApp({super.key});
  @override
  Widget build(BuildContext context) => MaterialApp.router(
        title: 'NexusAssign', debugShowCheckedModeBanner: false, theme: buildTheme(), routerConfig: _router,
        localizationsDelegates: GlobalMaterialLocalizations.delegates, supportedLocales: const [Locale('en', 'IN'), Locale('en')],
        builder: (_, child) => ListenableBuilder(
          listenable: session,
          builder: (_, _) {
            if (session.startError != null) return Scaffold(body: Center(child: Notice(title: 'NexusAssign is not available', text: session.startError!, action: FilledButton(onPressed: session.start, child: const Text('Try again')))));
            if (!session.ready) return const Scaffold(body: StartupSkeleton());
            return child!;
          },
        ),
      );
}
