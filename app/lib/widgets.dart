import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'api.dart';
import 'format.dart';
import 'platform.dart';
import 'theme.dart';
import 'skeleton.dart';
export 'skeleton.dart';

bool isCompact(BuildContext c) => MediaQuery.sizeOf(c).width < 1024;

/// Loads data, with loading, error + retry, and reload that keeps the old content visible.
class Load<T> extends StatefulWidget {
  const Load({super.key, required this.fetch, required this.builder, this.skeleton = SkeletonKind.list, this.autoRefresh});
  final Future<T> Function() fetch;
  final SkeletonKind skeleton;
  final Duration? autoRefresh;
  final Widget Function(BuildContext, T data, Future<void> Function() reload) builder;
  @override
  State<Load<T>> createState() => _LoadState<T>();
}

class _LoadState<T> extends State<Load<T>> {
  T? data;
  Object? error;
  int run = 0;
  Timer? _poll;
  bool _refreshing = false;

  @override
  void initState() {
    super.initState();
    reload();
    if (widget.autoRefresh case final interval?) {
      _poll = Timer.periodic(interval, (_) {
        if (mounted && data != null && !_refreshing && pageVisible() && ModalRoute.of(context)?.isCurrent != false) reload(silent: true);
      });
    }
  }

  @override
  void dispose() {
    _poll?.cancel();
    super.dispose();
  }

  Future<void> reload({bool silent = false}) async {
    final mine = ++run;
    _refreshing = true;
    try {
      final d = await widget.fetch();
      if (mounted && mine == run) setState(() { data = d; error = null; });
    } catch (e) {
      if (!mounted || mine != run) return;
      if (data != null) { if (!silent) toast(context, errorText(e)); } else { setState(() => error = e); }
    } finally {
      if (mine == run) _refreshing = false;
    }
  }

  @override
  Widget build(BuildContext context) {
    if (data != null) return widget.builder(context, data as T, reload);
    if (error != null) {
      return Center(child: SingleChildScrollView(child: Notice(title: 'This page did not load', text: errorText(error!), action: OutlinedButton(onPressed: () { setState(() => error = null); reload(); }, child: const Text('Try again')))));
    }
    return PageSkeleton(kind: widget.skeleton);
  }
}

/// Standard page: title row, optional actions, scrolling content.
class PageBody extends StatelessWidget {
  const PageBody({super.key, required this.title, this.subtitle, this.above, this.actions = const [], required this.children, this.maxWidth = 1240});
  final String title;
  final String? subtitle;
  final Widget? above;
  final List<Widget> actions, children;
  final double maxWidth;
  @override
  Widget build(BuildContext context) {
    final width = MediaQuery.sizeOf(context).width;
    final pad = width < 420 ? 12.0 : isCompact(context) ? 16.0 : 36.0;
    return SingleChildScrollView(
        primary: true,
        padding: EdgeInsets.fromLTRB(pad, isCompact(context) ? 16 : 32, pad, 56),
        child: Align(
          alignment: Alignment.topLeft,
          child: ConstrainedBox(
            constraints: BoxConstraints(maxWidth: maxWidth),
            child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
              if (above != null) Align(alignment: Alignment.centerLeft, child: above),
              Wrap(alignment: WrapAlignment.spaceBetween, crossAxisAlignment: WrapCrossAlignment.center, spacing: 24, runSpacing: 14, children: [
                Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
                  Semantics(header: true, child: Text(title, style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontSize: width < 420 ? 24 : 28))),
                  if (subtitle != null) Padding(padding: const EdgeInsets.only(top: 4), child: Text(subtitle!, style: const TextStyle(color: C.muted))),
                ]),
                if (actions.isNotEmpty) Wrap(spacing: 10, runSpacing: 10, children: actions),
              ]),
              SizedBox(height: width < 420 ? 16 : 22),
              ...children,
            ]),
          ),
        ),
    );
  }
}

class BackLink extends StatelessWidget {
  const BackLink(this.label, this.onTap, {super.key});
  final String label;
  final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Transform.translate(offset: const Offset(-12, 0), child: TextButton.icon(onPressed: onTap, icon: const Icon(Icons.arrow_back, size: 18), label: Text(label)));
}

class Panel extends StatelessWidget {
  const Panel({super.key, this.title, this.trailing, required this.child, this.padding = const EdgeInsets.all(20)});
  final String? title;
  final Widget? trailing;
  final Widget child;
  final EdgeInsets padding;
  @override
  Widget build(BuildContext context) => Container(
        margin: const EdgeInsets.only(bottom: 20),
        clipBehavior: Clip.antiAlias,
        decoration: BoxDecoration(color: C.surface, borderRadius: BorderRadius.circular(12), border: Border.all(color: C.line), boxShadow: const [BoxShadow(color: Color(0x0A263A35), blurRadius: 10, offset: Offset(0, 2))]),
        child: Material(
          type: MaterialType.transparency,
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            if (title != null)
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 16, 12, 0),
                child: Wrap(
                  alignment: WrapAlignment.spaceBetween,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  spacing: 8,
                  children: [Semantics(header: true, child: Text(title!, style: Theme.of(context).textTheme.titleMedium)), ?trailing],
                ),
              ),
            Padding(padding: padding == const EdgeInsets.all(20) && MediaQuery.sizeOf(context).width < 480 ? const EdgeInsets.all(14) : padding, child: child),
          ]),
        ),
      );
}

class Notice extends StatelessWidget {
  const Notice({super.key, required this.title, required this.text, this.action});
  final String title, text;
  final Widget? action;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 36, horizontal: 20),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Text(title, textAlign: TextAlign.center, style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 4),
          ConstrainedBox(constraints: const BoxConstraints(maxWidth: 440), child: Text(text, textAlign: TextAlign.center, style: const TextStyle(color: C.muted))),
          if (action != null) Padding(padding: const EdgeInsets.only(top: 16), child: action),
        ]),
      );
}

enum Tone { neutral, green, amber, red, blue }

(Color, Color) toneColors(Tone t) => switch (t) {
      Tone.neutral => (C.muted, C.soft), Tone.green => (C.green, C.greenSoft), Tone.amber => (C.amber, C.amberSoft),
      Tone.red => (C.red, C.redSoft), Tone.blue => (C.blue, C.blueSoft),
    };

class Tag extends StatelessWidget {
  const Tag(this.text, {super.key, this.tone = Tone.neutral, this.colors});
  final String text;
  final Tone tone;
  final (Color, Color)? colors;
  @override
  Widget build(BuildContext context) {
    final (fg, bg) = colors ?? toneColors(tone);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(5)),
      child: Text(text, style: TextStyle(color: fg, fontSize: 12.5, height: 1.35, fontWeight: FontWeight.w600)),
    );
  }
}

class LevelTag extends StatelessWidget {
  const LevelTag(this.level, {super.key});
  final int? level;
  @override
  Widget build(BuildContext context) => Tag(levelName(level), colors: C.level(level));
}

class Banner2 extends StatelessWidget {
  const Banner2(this.text, {super.key, this.tone = Tone.amber, this.action});
  final String text;
  final Tone tone;
  final Widget? action;
  @override
  Widget build(BuildContext context) {
    final (fg, bg) = toneColors(tone);
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(8)),
      child: Wrap(alignment: WrapAlignment.spaceBetween, spacing: 12, crossAxisAlignment: WrapCrossAlignment.center,
          children: [Text(text, style: TextStyle(color: fg, fontWeight: FontWeight.w500)), ?action]),
    );
  }
}

class Col {
  const Col(this.label, {this.flex = 2});
  final String label;
  final int flex;
}

class RowItem {
  const RowItem(this.cells, {this.onTap, this.menu});
  final List<Widget> cells;
  final VoidCallback? onTap;
  final Widget? menu;
}

/// A table on wide screens; on phones each row stacks into a labelled card.
class DataList extends StatelessWidget {
  const DataList({super.key, required this.cols, required this.rows});
  final List<Col> cols;
  final List<RowItem> rows;
  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(builder: (context, constraints) {
    final hasMenu = rows.any((r) => r.menu != null);
    final available = constraints.maxWidth - 40 - (hasMenu ? 44 : 0);
    final compact = available < (cols.length >= 5 ? 800 : 630) * MediaQuery.textScalerOf(context).scale(1);
    const head = TextStyle(color: C.muted, fontSize: 13, fontWeight: FontWeight.w500);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      if (!compact)
        Container(
          color: C.bg,
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 9),
          child: Row(children: [
            for (final c in cols) Expanded(flex: c.flex, child: Padding(padding: const EdgeInsets.only(right: 12), child: Text(c.label, style: head))),
            if (hasMenu) const SizedBox(width: 44),
          ]),
        ),
      for (final (i, r) in rows.indexed)
        InkWell(
          onTap: r.onTap,
          child: Container(
            decoration: BoxDecoration(border: i == 0 && compact ? null : const Border(top: BorderSide(color: C.line))),
            padding: EdgeInsets.fromLTRB(compact ? 12 : 20, 14, compact ? 12 : 20, 14),
            child: compact
                ? Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        r.cells.first,
                        const SizedBox(height: 8),
                        LayoutBuilder(builder: (context, inner) {
                          const spacing = 12.0;
                          final cellWidth = inner.maxWidth >= 220 ? (inner.maxWidth - spacing) / 2 : inner.maxWidth;
                          return Wrap(spacing: spacing, runSpacing: 10, children: [
                            for (var k = 1; k < cols.length; k++) SizedBox(
                              width: cols[k].label.isEmpty || cols[k].label == 'Action' ? inner.maxWidth : cellWidth,
                              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                                if (cols[k].label.isNotEmpty && cols[k].label != 'Action') Text(cols[k].label, style: head.copyWith(fontSize: 12)),
                                r.cells[k],
                              ]),
                            ),
                          ]);
                        }),
                      ]),
                    ),
                    if (r.menu != null) r.menu! else if (r.onTap != null && !cols.any((c) => c.label == 'Action')) const Padding(padding: EdgeInsets.all(8), child: Icon(Icons.chevron_right, color: C.muted)),
                  ])
                : Row(children: [
                    for (var k = 0; k < cols.length; k++) Expanded(flex: cols[k].flex, child: Padding(padding: const EdgeInsets.only(right: 12), child: Align(alignment: Alignment.centerLeft, child: r.cells[k]))),
                    if (hasMenu) SizedBox(width: 44, child: r.menu),
                  ]),
          ),
        ),
    ]);
    });
  }
}

/// Bold line with a quiet second line.
class Two extends StatelessWidget {
  const Two(this.a, this.b, {super.key});
  final String a, b;
  @override
  Widget build(BuildContext context) => Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
        Text(a, style: const TextStyle(fontWeight: FontWeight.w600)),
        if (b.isNotEmpty) Text(b, style: const TextStyle(color: C.muted, fontSize: 13)),
      ]);
}

class RowMenu extends StatelessWidget {
  const RowMenu(this.items, {super.key});
  final Map<String, VoidCallback> items;
  @override
  Widget build(BuildContext context) => PopupMenuButton<VoidCallback>(
        tooltip: 'More actions', icon: const Icon(Icons.more_horiz, color: C.muted), onSelected: (f) => f(),
        itemBuilder: (_) => [for (final e in items.entries) PopupMenuItem(value: e.value, child: Text(e.key, style: TextStyle(color: e.key.startsWith('Delete') ? C.red : C.ink)))],
      );
}

class Labelled extends StatelessWidget {
  const Labelled(this.label, this.child, {super.key, this.help});
  final String label;
  final String? help;
  final Widget child;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 16),
        child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
          ExcludeSemantics(child: Text(label, style: const TextStyle(fontWeight: FontWeight.w500))),
          const SizedBox(height: 6),
          child,
          if (help != null) Padding(padding: const EdgeInsets.only(top: 5), child: Text(help!, style: Theme.of(context).textTheme.bodySmall)),
        ]),
      );
}

/// Re-reveal the focused input after the keyboard/viewport finishes resizing.
/// EditableText's caret scroll happens on focus, but a mobile web keyboard can
/// shrink the viewport afterwards (including during a Dialog inset animation).
class KeyboardAwareInput extends StatefulWidget {
  const KeyboardAwareInput({super.key, required this.child});
  final Widget child;
  @override
  State<KeyboardAwareInput> createState() => _KeyboardAwareInputState();
}

class _KeyboardAwareInputState extends State<KeyboardAwareInput> with WidgetsBindingObserver {
  Timer? _settle;
  bool _focused = false;
  bool _frameQueued = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
  }

  void _revealAfterLayout() {
    if (!_focused || !mounted || _frameQueued) return;
    _frameQueued = true;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _frameQueued = false;
      if (!mounted || !_focused) return;
      // Use the actual view insets: Dialog removes them from its descendants.
      // Short mobile web viewports may resize without reporting an inset.
      final size = MediaQuery.sizeOf(context);
      if (View.of(context).viewInsets.bottom == 0 && (size.width >= 900 || size.height >= 550)) return;
      final target = context.findRenderObject();
      if (target is! RenderBox || !target.attached || !target.hasSize) return;
      final viewport = RenderAbstractViewport.maybeOf(target);
      final position = Scrollable.maybeOf(context)?.position;
      if (viewport == null || position == null || !position.hasContentDimensions) return;
      // Avoid moving an already visible input, or a large multiline editor
      // the framework is already scrolling to keep its caret visible.
      final start = viewport.getOffsetToReveal(target, 0).offset;
      final end = viewport.getOffsetToReveal(target, 1).offset;
      if (target.size.height > position.viewportDimension ||
          (start >= position.pixels + 12 && end <= position.pixels - 12)) return;
      Scrollable.ensureVisible(context, alignment: .12);
    });
    WidgetsBinding.instance.ensureVisualUpdate();
  }

  void _scheduleReveal() {
    _revealAfterLayout();
    _settle?.cancel();
    _settle = Timer(const Duration(milliseconds: 260), _revealAfterLayout);
  }

  @override
  void didChangeMetrics() {
    if (_focused) _scheduleReveal();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _settle?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Focus(
    canRequestFocus: false,
    skipTraversal: true,
    onFocusChange: (focused) {
      _focused = focused;
      if (focused) {
        _scheduleReveal();
      } else {
        _settle?.cancel();
      }
    },
    child: widget.child,
  );
}

class Field extends StatelessWidget {
  const Field(this.label, this.controller, {super.key, this.help, this.lines = 1, this.number = false, this.hint, this.secret = false, this.autofocus = false, this.onSubmit, this.onChanged, this.autofill});
  final String label;
  final TextEditingController controller;
  final String? help, hint;
  final int lines;
  final bool number, secret, autofocus;
  final VoidCallback? onSubmit;
  final ValueChanged<String>? onChanged;
  final Iterable<String>? autofill;
  @override
  Widget build(BuildContext context) => Labelled(
        label, help: help,
        Semantics(
          label: label,
          child: KeyboardAwareInput(child: TextField(
            controller: controller, scrollPadding: const EdgeInsets.all(24), minLines: secret ? 1 : lines, maxLines: secret ? 1 : (lines == 1 ? 1 : lines + 8), obscureText: secret, autofocus: autofocus, autofillHints: autofill,
            keyboardType: number ? const TextInputType.numberWithOptions(decimal: true) : (lines > 1 ? TextInputType.multiline : TextInputType.text),
            inputFormatters: number ? [FilteringTextInputFormatter.allow(RegExp(r'[0-9.]'))] : null,
            decoration: InputDecoration(hintText: hint), onChanged: onChanged, onSubmitted: onSubmit == null ? null : (_) => onSubmit!(),
          )),
        ),
      );
}

class Pick<T> extends StatelessWidget {
  const Pick(this.label, {super.key, required this.value, required this.options, required this.onChanged, this.help, this.hint});
  final String label;
  final String? help, hint;
  final T? value;
  final Map<T, String> options;
  final ValueChanged<T?>? onChanged;
  @override
  Widget build(BuildContext context) => Labelled(
        label, help: help,
        Semantics(
          label: label,
          child: DropdownButtonFormField<T>(
            initialValue: options.containsKey(value) ? value : null, isExpanded: true, hint: Text(hint ?? 'Choose'), onChanged: onChanged,
            style: const TextStyle(fontFamily: 'Plex', fontSize: 14, color: C.ink), dropdownColor: C.surface, borderRadius: BorderRadius.circular(8),
            items: [for (final e in options.entries) DropdownMenuItem(value: e.key, child: Text(e.value, overflow: TextOverflow.ellipsis))],
          ),
        ),
      );
}

class DateField extends StatelessWidget {
  const DateField(this.label, {super.key, required this.value, required this.onChanged, this.time = false, this.first, this.help});
  final String label;
  final DateTime? value;
  final ValueChanged<DateTime> onChanged;
  final bool time;
  final DateTime? first;
  final String? help;
  @override
  Widget build(BuildContext context) {
    Future<void> pick() async {
      final from = first ?? DateTime(2020), start = value != null && value!.isAfter(from) ? value! : (first ?? DateTime.now()).add(const Duration(days: 1));
      final d = await showDatePicker(context: context, initialDate: start, firstDate: DateUtils.dateOnly(from), lastDate: DateTime(2100));
      if (d == null || !context.mounted) return;
      if (!time) return onChanged(d);
      final t = await showTimePicker(context: context, initialTime: value == null ? const TimeOfDay(hour: 17, minute: 0) : TimeOfDay.fromDateTime(value!));
      if (t != null && context.mounted) onChanged(DateTime(d.year, d.month, d.day, t.hour, t.minute));
    }

    final iso = value?.toIso8601String();
    return Labelled(
      label, help: help,
      OutlinedButton(
        onPressed: pick,
        style: OutlinedButton.styleFrom(alignment: Alignment.centerLeft, minimumSize: const Size(0, 46), padding: const EdgeInsets.symmetric(horizontal: 14), side: const BorderSide(color: C.lineStrong), textStyle: const TextStyle(fontFamily: 'Plex', fontSize: 14)),
        child: Row(children: [Expanded(child: Text(iso == null ? 'Choose a date' : (time ? when(iso) : day(iso)), semanticsLabel: '$label: ${iso == null ? 'not set' : (time ? when(iso) : day(iso))}')), const Icon(Icons.calendar_today_outlined, size: 17, color: C.muted)]),
      ),
    );
  }
}

/// A button that shows progress and blocks double clicks while its action runs.
class Act extends StatefulWidget {
  const Act(this.label, this.run, {super.key, this.primary = true, this.icon, this.danger = false});
  final String label;
  final Future<void> Function()? run;
  final bool primary, danger;
  final IconData? icon;
  @override
  State<Act> createState() => _ActState();
}

class _ActState extends State<Act> {
  bool busy = false;
  Future<void> go() async {
    setState(() => busy = true);
    try { await widget.run!(); } catch (e) { if (mounted) toast(context, errorText(e)); } finally { if (mounted) setState(() => busy = false); }
  }

  @override
  Widget build(BuildContext context) {
    final press = busy || widget.run == null ? null : go;
    final child = Row(mainAxisSize: MainAxisSize.min, children: [
      if (busy) const Padding(padding: EdgeInsets.only(right: 10), child: SizedBox(width: 15, height: 15, child: CircularProgressIndicator(strokeWidth: 2, color: C.muted)))
      else if (widget.icon != null) Padding(padding: const EdgeInsets.only(right: 8), child: Icon(widget.icon, size: 18)),
      Flexible(child: Text(widget.label)),
    ]);
    return widget.primary
        ? FilledButton(onPressed: press, style: widget.danger ? FilledButton.styleFrom(backgroundColor: C.red) : null, child: child)
        : OutlinedButton(onPressed: press, child: child);
  }
}

void toast(BuildContext c, String text) => ScaffoldMessenger.of(c)
  ..clearSnackBars()
  ..showSnackBar(SnackBar(content: Text(text), width: MediaQuery.sizeOf(c).width < 460 ? MediaQuery.sizeOf(c).width - 32 : 420, duration: Duration(seconds: text.length > 70 ? 7 : 4)));

/// Form in a dialog. Errors from the server appear above the buttons and nothing typed is lost.
Future<bool> showForm(BuildContext context, {required String title, required String action, required List<Widget> Function(StateSetter) fields, required Future<void> Function() submit, bool danger = false}) async =>
    await showDialog<bool>(context: context, barrierDismissible: danger, builder: (_) => _FormDialog(title, action, fields, submit, danger)) ?? false;

class _FormDialog extends StatefulWidget {
  const _FormDialog(this.title, this.action, this.fields, this.submit, this.danger);
  final String title, action;
  final List<Widget> Function(StateSetter) fields;
  final Future<void> Function() submit;
  final bool danger;
  @override
  State<_FormDialog> createState() => _FormDialogState();
}

class _FormDialogState extends State<_FormDialog> {
  String? error;
  bool saving = false;
  final scroll = ScrollController();

  @override
  void dispose() {
    scroll.dispose();
    super.dispose();
  }

  Future<void> go() async {
    if (saving) return;
    FocusScope.of(context).unfocus();
    setState(() { saving = true; error = null; });
    try {
      await widget.submit();
      if (mounted) Navigator.pop(context, true);
    } catch (e) {
      if (!mounted) return;
      setState(() { saving = false; error = errorText(e); });
      if (scroll.hasClients) scroll.jumpTo(0);
    }
  }

  @override
  Widget build(BuildContext context) {
    // On phones, the keyboard can leave only a few hundred pixels. Keep the
    // entire form scrollable, including its actions, instead of reserving a
    // large fixed footer that can cover the focused field.
    final compact = MediaQuery.sizeOf(context).width < 900;
    final actions = Padding(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
      child: Wrap(alignment: WrapAlignment.end, spacing: 8, runSpacing: 4, children: [
        TextButton(onPressed: saving ? null : () => Navigator.pop(context, false), child: const Text('Cancel')),
        Act(widget.action, go, danger: widget.danger),
      ]),
    );
    return PopScope(
      canPop: !saving,
      child: Dialog(
        insetPadding: EdgeInsets.all(compact ? 8 : 16),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 500),
          child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Flexible(
              child: SingleChildScrollView(
                controller: scroll,
                padding: EdgeInsets.fromLTRB(compact ? 16 : 24, 22, compact ? 16 : 24, 4),
                child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                  Semantics(header: true, child: Text(widget.title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w600))),
                  const SizedBox(height: 16),
                  if (error != null) Semantics(liveRegion: true, child: Banner2(error!, tone: Tone.red)),
                  AbsorbPointer(
                    absorbing: saving,
                    child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: widget.fields(setState)),
                  ),
                  if (compact) actions,
                ]),
              ),
            ),
            if (!compact) actions,
          ]),
        ),
      ),
    );
  }

}

Future<bool> confirm(BuildContext c, {required String title, required String text, required String action, required Future<void> Function() run}) =>
    showForm(c, title: title, action: action, danger: true, submit: run, fields: (_) => [Text(text), const SizedBox(height: 8)]);

class SearchBox extends StatelessWidget {
  const SearchBox({super.key, required this.hint, required this.onChanged});
  final String hint;
  final ValueChanged<String> onChanged;
  @override
  Widget build(BuildContext context) => SizedBox(
        width: isCompact(context) ? double.infinity : 280,
        child: Semantics(label: hint, child: KeyboardAwareInput(child: TextField(scrollPadding: const EdgeInsets.all(24), onChanged: onChanged, decoration: InputDecoration(hintText: hint, prefixIcon: const Icon(Icons.search, size: 19, color: C.muted))))),
      );
}

const imageTypes = {'jpg', 'jpeg', 'png', 'webp'};

class FileRow extends StatelessWidget {
  const FileRow(this.file, {super.key, this.onRemove});
  final J file;
  final VoidCallback? onRemove;
  @override
  Widget build(BuildContext context) {
    final ext = '${file['ext']}', canView = file['id'] != null && ({'pdf', 'txt', 'md', 'csv'}.contains(ext) || imageTypes.contains(ext));
    final name = '${file['name']}';
    final info = Row(children: [
      Container(width: 38, alignment: Alignment.center, padding: const EdgeInsets.symmetric(vertical: 5), decoration: BoxDecoration(color: C.soft, borderRadius: BorderRadius.circular(4)), child: Text(ext.toUpperCase(), style: const TextStyle(fontSize: 10.5, fontWeight: FontWeight.w600, color: C.muted))),
      const SizedBox(width: 10),
      Expanded(child: Two(name, fileSize(file['size'] ?? 0))),
    ]);
    return LayoutBuilder(builder: (context, constraints) {
      final mobile = constraints.maxWidth < 420;
      final actions = [
        if (canView) TextButton.icon(onPressed: () => _try(context, () => api.open(file)), icon: const Icon(Icons.open_in_new, size: 18), label: const Text('Open')),
        if (file['id'] != null && onRemove == null) TextButton.icon(onPressed: () => _try(context, () => api.download(file)), icon: const Icon(Icons.download_outlined, size: 18), label: const Text('Download')),
        if (onRemove != null) IconButton(tooltip: 'Remove $name', icon: const Icon(Icons.close, size: 19), onPressed: onRemove),
      ];
      return Container(
        margin: const EdgeInsets.only(bottom: 8),
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(borderRadius: BorderRadius.circular(8), border: Border.all(color: C.line)),
        child: mobile
          ? Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [info, if (actions.isNotEmpty) Wrap(alignment: WrapAlignment.end, children: actions)])
          : Row(children: [Expanded(child: info), ...actions]),
      );
    });
  }

  Future<void> _try(BuildContext c, Future<void> Function() f) async { try { await f(); } catch (e) { if (c.mounted) toast(c, errorText(e)); } }
}

/// Shows an uploaded picture inside the page.
class Picture extends StatefulWidget {
  const Picture(this.file, {super.key});
  final J file;
  @override
  State<Picture> createState() => _PictureState();
}

class _PictureState extends State<Picture> {
  late final link = api.fileLink(widget.file['id'], inline: true);
  @override
  Widget build(BuildContext context) => FutureBuilder(
        future: link,
        builder: (_, s) => ClipRRect(
          borderRadius: BorderRadius.circular(8),
          child: s.hasData
              ? InkWell(
                  onTap: () => showDialog(context: context, builder: (_) => Dialog.fullscreen(backgroundColor: C.bg, child: Stack(children: [
                    Positioned.fill(child: InteractiveViewer(maxScale: 6, child: Image.network(s.data!, semanticLabel: widget.file['name']))),
                    Positioned(top: 12, right: 12, child: FilledButton.icon(onPressed: () => Navigator.pop(context), icon: const Icon(Icons.close, size: 18), label: const Text('Close'))),
                  ]))),
                  child: Image.network(s.data!, fit: BoxFit.fitWidth, width: double.infinity, semanticLabel: 'Enlarge ${widget.file['name']}', loadingBuilder: (_, child, progress) => progress == null ? child : const SkeletonPulse(label: 'Loading image', child: SkeletonBlock(height: 240, width: double.infinity)), errorBuilder: (_, _, _) => const _NoPreview()),
                )
              : s.hasError ? const _NoPreview() : const SkeletonPulse(label: 'Loading image', child: SkeletonBlock(height: 240, width: double.infinity)),
        ),
      );
}

class _NoPreview extends StatelessWidget {
  const _NoPreview();
  @override
  Widget build(BuildContext context) => Container(color: C.soft, height: 100, alignment: Alignment.center, child: const Padding(padding: EdgeInsets.all(12), child: Text('Preview not available. Open or download the file instead.', textAlign: TextAlign.center)));
}

/// Choose files, check size and type straight away, and list them.
class FilePickerBox extends StatelessWidget {
  const FilePickerBox({super.key, required this.files, required this.onChanged, this.types = const [], this.label = 'Choose files'});
  final List<PickedFile> files;
  final ValueChanged<List<PickedFile>> onChanged;
  final List<String> types;
  final String label;
  @override
  Widget build(BuildContext context) {
    final limit = (session.config['maxFileMb'] ?? 20) as num;
    final totalLimit = session.config['maxUploadMb'] as num?;
    final allowed = types.isEmpty ? List<String>.from(session.config['types'] ?? []) : types;
    final photos = allowed.where((t) => ['jpg','jpeg','png','webp'].contains(t)).toList();
    Future<void> add({bool pictures = false, bool camera = false}) async {
      final got = await pickFiles(types: pictures ? photos : allowed, multiple: !camera, photos: pictures, camera: camera);
      if (!context.mounted) return;
      String? problem;
      final ok = [...files];
      for (final f in got) {
        if (!allowed.contains(f.ext)) { problem = '"${f.name}" is not an accepted file type. Use JPG, PNG or WebP for photos.'; }
        else if (f.bytes.length > limit * 1048576) { problem = '"${f.name}" is larger than $limit MB.'; }
        else if (f.bytes.isEmpty) { problem = '"${f.name}" is empty.'; }
        else if (ok.length >= 10) { problem = 'You can add up to 10 files.'; }
        else if (totalLimit != null && ok.fold<int>(f.bytes.length, (n,x) => n + x.bytes.length) > totalLimit * 1000000) { problem = 'The total upload must be $totalLimit MB or less. Choose fewer or smaller files.'; }
        else { ok.add(f); }
      }
      if (problem != null && context.mounted) toast(context, problem);
      if (ok.length != files.length) onChanged(ok);
    }
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      if (totalLimit != null) Padding(padding: const EdgeInsets.only(bottom: 8), child: Text('Up to $totalLimit MB total per upload.', style: const TextStyle(color: C.muted))),
      for (final f in files) FileRow({'name': f.name, 'ext': f.ext, 'size': f.bytes.length}, onRemove: () => onChanged([...files]..remove(f))),
      Wrap(spacing: 8, runSpacing: 8, children: [
        OutlinedButton.icon(icon: const Icon(Icons.attach_file, size: 18), label: Text(files.isEmpty ? label : 'Add more files'), onPressed: () => add()),
        if (photos.isNotEmpty) OutlinedButton.icon(icon: const Icon(Icons.photo_library_outlined, size: 18), label: const Text('Add photos'), onPressed: () => add(pictures: true)),
        if (photos.isNotEmpty && isCompact(context)) OutlinedButton.icon(icon: const Icon(Icons.photo_camera_outlined, size: 18), label: const Text('Take photo'), onPressed: () => add(pictures: true, camera: true)),
      ]),
    ]);
  }
}
