import 'package:flutter/material.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_web_plugins/url_strategy.dart';
import 'package:go_router/go_router.dart';
import 'admin.dart' deferred as admin;
import 'api.dart';
import 'login.dart';
import 'platform.dart' show reloadApp;
import 'shell.dart';
import 'student.dart' deferred as student;
import 'teacher.dart' deferred as teacher;
import 'teacher_form.dart' deferred as teacher_form;
import 'teacher_review.dart' deferred as teacher_review;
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


// Keep sign-in and the shared shell eager; load management and grading code
// only when the signed-in user's route actually needs it.
class _DeferredLibrary {
  _DeferredLibrary(this.load);
  final Future<dynamic> Function() load;
  bool loaded = false;
  Future<void>? _pending;

  Future<void> ensure() => _pending ??= () async {
    try { await load(); loaded = true; }
    catch (_) { _pending = null; rethrow; }
  }();
}

class _DeferredPage extends StatefulWidget {
  const _DeferredPage(this.library, this.builder);
  final _DeferredLibrary library;
  final Widget Function() builder;
  @override
  State<_DeferredPage> createState() => _DeferredPageState();
}

class _DeferredPageState extends State<_DeferredPage> {
  late Future<void> pending = widget.library.ensure();
  @override
  Widget build(BuildContext context) {
    if (widget.library.loaded) return widget.builder();
    return FutureBuilder<void>(
      future: pending,
      builder: (_, snapshot) {
        if (widget.library.loaded) return widget.builder();
        if (snapshot.hasError) return Center(child: Notice(
          title: 'This page did not load', text: 'Check your connection, or reload the app if an update was published.',
          action: Wrap(spacing: 8, runSpacing: 8, alignment: WrapAlignment.center, children: [
            OutlinedButton(onPressed: () => setState(() { pending = widget.library.ensure(); }), child: const Text('Try again')),
            TextButton(onPressed: reloadApp, child: const Text('Reload app')),
          ]),
        ));
        return const PageSkeleton();
      },
    );
  }
}

GoRoute _lazyPage(String path, _DeferredLibrary library, Widget Function(GoRouterState) build) =>
    _page(path, (state) => _DeferredPage(library, () => build(state)));

final _adminPages = _DeferredLibrary(admin.loadLibrary);
final _studentPages = _DeferredLibrary(student.loadLibrary);
final _teacherPages = _DeferredLibrary(teacher.loadLibrary);
final _teacherFormPages = _DeferredLibrary(teacher_form.loadLibrary);
final _teacherReviewPages = _DeferredLibrary(teacher_review.loadLibrary);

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
        _lazyPage('/admin', _adminPages, (_) => admin.AdminOverview()),
        _lazyPage('/admin/students', _adminPages, (_) => admin.PeoplePage('student')),
        _lazyPage('/admin/teachers', _adminPages, (_) => admin.PeoplePage('teacher')),
        _lazyPage('/admin/classes', _adminPages, (_) => admin.ClassesPage()),
        _lazyPage('/admin/subjects', _adminPages, (_) => admin.SubjectsPage()),
        _lazyPage('/admin/years', _adminPages, (_) => admin.YearsPage()),
        _lazyPage('/teacher', _teacherPages, (_) => teacher.TeacherOverview()),
        _lazyPage('/teacher/students', _teacherPages, (_) => teacher.TeacherStudents()),
        _lazyPage('/teacher/classes', _teacherPages, (s) {
          final level = int.tryParse(s.uri.queryParameters['year'] ?? '');
          return teacher.TeacherClasses(initialLevel: const [1, 2, 3].contains(level) ? level : null);
        }),
        _lazyPage('/teacher/classes/:id', _teacherPages, (s) => teacher.TeacherClass(s.pathParameters['id']!)),
        _lazyPage('/teacher/assignments', _teacherPages, (_) => teacher.TeacherAssignments()),
        _lazyPage('/teacher/assignments/new', _teacherFormPages, (s) => teacher_form.AssignmentForm(subjectId: s.uri.queryParameters['subject'])),
        _lazyPage('/teacher/assignments/:id', _teacherReviewPages, (s) => teacher_review.AssignmentPage(s.pathParameters['id']!, tab: s.uri.queryParameters['tab'])),
        _lazyPage('/teacher/assignments/:id/edit', _teacherFormPages, (s) => teacher_form.AssignmentForm(id: s.pathParameters['id'])),
        _lazyPage('/teacher/assignments/:id/student/:student', _teacherReviewPages, (s) => teacher_review.GradePage(s.pathParameters['id']!, s.pathParameters['student']!)),
        _lazyPage('/teacher/extensions', _teacherPages, (_) => teacher.ExtensionsPage()),
        _lazyPage('/teacher/similarity', _teacherReviewPages, (_) => teacher_review.SimilarityPage()),
        _lazyPage('/teacher/similarity/:id', _teacherReviewPages, (s) => teacher_review.ComparePage(s.pathParameters['id']!)),
        _lazyPage('/student', _studentPages, (_) => student.StudentHome()),
        _lazyPage('/student/marks', _studentPages, (_) => student.MarksPage()),
        _lazyPage('/student/assignments/:id', _studentPages, (s) => student.StudentAssignment(s.pathParameters['id']!)),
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
