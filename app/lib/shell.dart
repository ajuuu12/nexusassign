import 'dart:async';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'api.dart';
import 'format.dart';
import 'theme.dart';
import 'visuals.dart';
import 'widgets.dart';

const _nav = {
  'admin': [('Overview', '/admin', Icons.home_outlined), ('Students', '/admin/students', Icons.school_outlined), ('Teachers', '/admin/teachers', Icons.person_outline), ('Classes', '/admin/classes', Icons.groups_outlined), ('Subjects', '/admin/subjects', Icons.menu_book_outlined), ('Academic years', '/admin/years', Icons.event_outlined)],
  'teacher': [('Overview', '/teacher', Icons.home_outlined), ('Classes', '/teacher/classes', Icons.groups_outlined), ('Students', '/teacher/students', Icons.school_outlined), ('Assignments', '/teacher/assignments', Icons.assignment_outlined), ('Extension requests', '/teacher/extensions', Icons.more_time), ('Similarity', '/teacher/similarity', Icons.compare_outlined)],
  'student': [('Assignments', '/student', Icons.assignment_outlined), ('Marks', '/student/marks', Icons.grading_outlined)],
};

class Wordmark extends StatelessWidget {
  const Wordmark({super.key, this.size = 19});
  final double size;
  @override
  Widget build(BuildContext context) => Row(mainAxisSize: MainAxisSize.min, children: [LogoMark(size: size * 1.5), SizedBox(width: size * .5), Flexible(child: FittedBox(fit: BoxFit.scaleDown, child: Text('NexusAssign', style: TextStyle(fontSize: size, fontWeight: FontWeight.w700, letterSpacing: -0.3))))]);
}

class Shell extends StatefulWidget {
  const Shell({super.key, required this.path, required this.child});
  final String path;
  final Widget child;
  @override
  State<Shell> createState() => _ShellState();
}

class _ShellState extends State<Shell> {
  late final Timer poll = Timer.periodic(const Duration(seconds: 45), (_) => session.refreshNotifications());
  @override
  void initState() { super.initState(); poll; }
  @override
  void dispose() { poll.cancel(); super.dispose(); }

  @override
  Widget build(BuildContext context) {
    final compact = isCompact(context);
    return Scaffold(
      appBar: compact ? AppBar(backgroundColor: C.surface, titleSpacing: 0, shape: const Border(bottom: BorderSide(color: C.line)), title: const Wordmark(), actions: const [Bell(), SizedBox(width: 4)]) : null,
      drawer: compact ? Drawer(backgroundColor: C.side, shape: const RoundedRectangleBorder(), child: SafeArea(child: Side(widget.path, inDrawer: true))) : null,
      body: compact
          ? SafeArea(top: false, child: widget.child)
          : Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Container(width: 256, decoration: const BoxDecoration(color: C.side), child: Side(widget.path)),
              Expanded(child: widget.child),
            ]),
    );
  }
}

class Side extends StatelessWidget {
  const Side(this.path, {super.key, this.inDrawer = false});
  final String path;
  final bool inDrawer;
  @override
  Widget build(BuildContext context) {
    final items = _nav[session.role] ?? const [], u = session.user ?? {};
    // the longest matching path wins, so "/teacher" is not active on "/teacher/classes"
    final active = items.map((i) => i.$2).where((p) => path == p || path.startsWith('$p/')).fold('', (a, b) => b.length > a.length ? b : a);
    final detail = switch (session.role) { 'student' => '${u['className']}'.isEmpty ? 'No class yet' : '${u['className']}', 'teacher' => 'Teacher', _ => 'Administrator' };
    return Material(
      type: MaterialType.transparency,
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Padding(padding: const EdgeInsets.fromLTRB(18, 20, 10, 20), child: Row(children: [const Expanded(child: Wordmark()), if (!inDrawer) const Bell()])),
        Expanded(
          child: ListView(padding: const EdgeInsets.symmetric(horizontal: 12), children: [
            for (final (label, to, icon) in items)
              Padding(
                padding: const EdgeInsets.only(bottom: 2),
                child: Semantics(
                  selected: to == active,
                  child: ListTile(
                    dense: true, minTileHeight: 44, horizontalTitleGap: 12, contentPadding: const EdgeInsets.symmetric(horizontal: 12),
                    selected: to == active, selectedTileColor: C.surface, selectedColor: C.primary, iconColor: C.muted, textColor: C.ink,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                    leading: Icon(icon, size: 20),
                    title: Text(label, style: TextStyle(fontFamily: 'Plex', fontSize: 14, fontWeight: to == active ? FontWeight.w600 : FontWeight.w500)),
                    onTap: () { if (inDrawer) Navigator.pop(context); context.go(to); },
                  ),
                ),
              ),
          ]),
        ),
        const Divider(height: 1, color: Color(0xFFD5DFDA)),
        PopupMenuButton<String>(
          tooltip: 'Account', position: PopupMenuPosition.over, offset: const Offset(10, -100),
          onSelected: (v) => v == 'out' ? session.end() : _changePassword(context),
          itemBuilder: (_) => const [PopupMenuItem(value: 'pw', child: Text('Change password')), PopupMenuItem(value: 'out', child: Text('Sign out'))],
          child: Padding(padding: const EdgeInsets.fromLTRB(16, 14, 16, 16), child: Row(children: [Expanded(child: Person('${u['name'] ?? ''}', detail)), const Icon(Icons.unfold_more, size: 18, color: C.muted)])),
        ),
      ]),
    );
  }
}

Future<void> _changePassword(BuildContext context) async {
  final now = TextEditingController(), next = TextEditingController(), again = TextEditingController();
  final ok = await showForm(context, title: 'Change password', action: 'Change password', fields: (_) => [
    Field('Current password', now, secret: true, autofocus: true),
    Field('New password', next, secret: true, help: 'At least 8 characters. Other devices will be signed out.'),
    Field('Repeat new password', again, secret: true),
  ], submit: () async {
    if (next.text != again.text) throw ApiError('The two new passwords do not match.');
    session.setToken((await api.post('/me/password', {'current': now.text, 'next': next.text}))['token']);
  });
  if (ok && context.mounted) toast(context, 'Password changed.');
}

class Bell extends StatelessWidget {
  const Bell({super.key});
  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: session,
        builder: (_, _) {
          final n = session.unread;
          return IconButton(
            tooltip: n == 0 ? 'Notifications' : 'Notifications, $n unread',
            icon: Badge(isLabelVisible: n > 0, backgroundColor: C.red, label: Text('$n'), child: const Icon(Icons.notifications_none, size: 22)),
            onPressed: () { session.refreshNotifications(); showDialog(context: context, builder: (_) => const _Notifications()); },
          );
        },
      );
}

class _Notifications extends StatelessWidget {
  const _Notifications();
  @override
  Widget build(BuildContext context) => Dialog(
        insetPadding: const EdgeInsets.all(16),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 480, maxHeight: 600),
          child: ListenableBuilder(
            listenable: session,
            builder: (_, _) => Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(24, 14, 10, 8),
                child: Row(children: [
                  const Expanded(child: Text('Notifications', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600))),
                  IconButton(tooltip: 'Close', onPressed: () => Navigator.pop(context), icon: const Icon(Icons.close, size: 20)),
                ]),
              ),
              if (session.unread > 0) Align(alignment: Alignment.centerLeft, child: Padding(padding: const EdgeInsets.only(left: 12), child: TextButton(onPressed: session.markRead, child: const Text('Mark all read')))),
              const Divider(height: 1),
              Flexible(
                child: ListView(shrinkWrap: true, children: [
                  if (session.notifications.isEmpty) const Notice(title: 'Nothing yet', text: 'New assignments, reminders and marks will appear here.'),
                  for (final n in session.notifications)
                    InkWell(
                      onTap: () {
                        session.markRead(n['id']);
                        Navigator.pop(context);
                        if (n['link'] != null) GoRouter.of(context).go(n['link']);
                      },
                      child: Container(
                        padding: const EdgeInsets.fromLTRB(24, 12, 20, 12),
                        decoration: BoxDecoration(color: n['read'] == true ? null : C.primarySoft.withValues(alpha: .45), border: const Border(bottom: BorderSide(color: C.line))),
                        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text('${n['title']}', style: TextStyle(fontWeight: n['read'] == true ? FontWeight.w500 : FontWeight.w600)),
                          Text('${n['body']}', style: const TextStyle(color: C.muted)),
                          Text(relative(n['at']), style: const TextStyle(color: C.muted, fontSize: 12.5)),
                        ]),
                      ),
                    ),
                ]),
              ),
            ]),
          ),
        ),
      );
}
