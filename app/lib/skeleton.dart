import 'package:flutter/material.dart';
import 'theme.dart';

enum SkeletonKind { list, dashboard, detail, form, inline }

/// One gentle pulse for the entire placeholder, with no repeated announcements
/// or fake interactive controls. Reduced-motion users get static placeholders.
class SkeletonPulse extends StatefulWidget {
  const SkeletonPulse({super.key, required this.child, this.label = 'Loading content'});
  final Widget child;
  final String label;

  @override
  State<SkeletonPulse> createState() => _SkeletonPulseState();
}

class _SkeletonPulseState extends State<SkeletonPulse> with SingleTickerProviderStateMixin {
  late final AnimationController _pulse = AnimationController(
    vsync: this, duration: const Duration(milliseconds: 1100), value: 1,
    lowerBound: .62,
  );

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context) || MediaQuery.accessibleNavigationOf(context)) {
      _pulse.stop();
      _pulse.value = 1;
    } else if (!_pulse.isAnimating) {
      _pulse.repeat(reverse: true);
    }
  }

  @override
  void dispose() { _pulse.dispose(); super.dispose(); }

  @override
  Widget build(BuildContext context) => Semantics(
    container: true, liveRegion: true, label: widget.label,
    child: ExcludeSemantics(child: IgnorePointer(child: RepaintBoundary(
      child: FadeTransition(opacity: _pulse, child: widget.child),
    ))),
  );
}

class SkeletonBlock extends StatelessWidget {
  const SkeletonBlock({super.key, this.width, this.height = 14, this.radius = 6});
  final double? width;
  final double height, radius;

  @override
  Widget build(BuildContext context) => Container(
    width: width, height: height,
    decoration: BoxDecoration(color: C.soft, borderRadius: BorderRadius.circular(radius)),
  );
}

Widget _line(double fraction, {double height = 14}) => FractionallySizedBox(
  alignment: Alignment.centerLeft, widthFactor: fraction, child: SkeletonBlock(height: height),
);

Widget _card(Widget child) => Container(
  padding: const EdgeInsets.all(16),
  decoration: BoxDecoration(color: C.surface, border: Border.all(color: C.line), borderRadius: BorderRadius.circular(12)),
  child: child,
);

Widget _row(bool compact, int index) => Padding(
  padding: const EdgeInsets.symmetric(vertical: 12),
  child: Row(crossAxisAlignment: CrossAxisAlignment.center, children: [
    const SkeletonBlock(width: 42, height: 42, radius: 8),
    const SizedBox(width: 12),
    Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      _line(index.isEven ? .84 : .62),
      const SizedBox(height: 9),
      _line(.48, height: 11),
    ])),
    if (!compact) ...[
      const SizedBox(width: 24), Expanded(child: _line(.75)),
      const SizedBox(width: 16), Expanded(child: _line(.57)),
    ],
    const SizedBox(width: 12),
    SkeletonBlock(width: compact ? 44 : 72, height: 22),
  ]),
);

Widget _list(bool compact, {int rows = 4}) => _card(Column(
  crossAxisAlignment: CrossAxisAlignment.stretch, children: [
    _line(.42, height: 17),
    const SizedBox(height: 12),
    for (var i = 0; i < rows; i++) ...[
      if (i > 0) const Divider(height: 1, color: C.line),
      _row(compact, i),
    ],
  ],
));

Widget _stats(bool compact) => Column(children: [
  for (var row = 0; row < (compact ? 2 : 1); row++)
    Padding(padding: const EdgeInsets.only(bottom: 12), child: Row(children: [
      for (var i = 0; i < (compact ? 2 : 4); i++) ...[
        if (i > 0) const SizedBox(width: 12),
        Expanded(child: _card(Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const SkeletonBlock(width: 30, height: 30, radius: 8),
          const SizedBox(height: 12), _line(.40, height: 24),
          const SizedBox(height: 10), _line(.78),
        ]))),
      ],
    ])),
]);

Widget _detail(bool form) => _card(Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
  _line(.52, height: 18), const SizedBox(height: 20),
  for (var i = 0; i < 3; i++) ...[
    _line(.28, height: 12), const SizedBox(height: 8),
    if (form) const SkeletonBlock(height: 44, width: double.infinity, radius: 8)
    else ...[_line(.94), const SizedBox(height: 8), _line(.66)],
    const SizedBox(height: 20),
  ],
  const SkeletonBlock(width: 124, height: 40, radius: 8),
]));

/// Matches the existing PageBody padding and 1240px content width. Inline
/// sections deliberately avoid their own scroll view or page-heading skeleton.
class PageSkeleton extends StatelessWidget {
  const PageSkeleton({super.key, this.kind = SkeletonKind.list});
  final SkeletonKind kind;
  @override
  Widget build(BuildContext context) {
    if (kind == SkeletonKind.inline) {
      return LayoutBuilder(builder: (_, constraints) => SkeletonPulse(
        child: _list(constraints.maxWidth < 720, rows: 2),
      ));
    }
    final width = MediaQuery.sizeOf(context).width;
    final pad = width < 420 ? 12.0 : width < 900 ? 16.0 : 36.0;
    return SingleChildScrollView(
      primary: false,
      padding: EdgeInsets.fromLTRB(pad, width < 900 ? 16 : 32, pad, 56),
      child: Align(alignment: Alignment.topLeft, child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 1240),
        child: LayoutBuilder(builder: (_, c) {
          final compact = width < 900 || c.maxWidth < 720;
          return SkeletonPulse(child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            _line(compact ? .60 : .32, height: 28),
            const SizedBox(height: 10), _line(compact ? .82 : .44),
            const SizedBox(height: 22),
            if (kind == SkeletonKind.dashboard) ...[
              _stats(compact), const SizedBox(height: 8),
            ],
            if (kind == SkeletonKind.detail || kind == SkeletonKind.form) ...[
              _detail(kind == SkeletonKind.form), const SizedBox(height: 20),
            ],
            _list(compact, rows: kind == SkeletonKind.form ? 1 : 4),
          ]));
        }),
      )),
    );
  }
}

/// Authentication is not yet resolved, so show a neutral branded placeholder
/// rather than guessing the user's role or rendering protected content.
class StartupSkeleton extends StatelessWidget {
  const StartupSkeleton({super.key});
  @override
  Widget build(BuildContext context) => Center(child: SingleChildScrollView(
    padding: const EdgeInsets.all(24),
    child: ConstrainedBox(constraints: const BoxConstraints(maxWidth: 380), child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch, mainAxisSize: MainAxisSize.min,
      children: [
        const Text('NexusAssign', textAlign: TextAlign.center, style: TextStyle(fontSize: 21, fontWeight: FontWeight.w700, color: C.primary)),
        const SizedBox(height: 24),
        SkeletonPulse(label: 'Opening NexusAssign', child: _card(Column(
          crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            _line(.52, height: 24), const SizedBox(height: 18),
            const SkeletonBlock(height: 44, radius: 8), const SizedBox(height: 14),
            const SkeletonBlock(height: 44, radius: 8), const SizedBox(height: 18),
            _line(.64),
          ],
        ))),
      ],
    )),
  ));
}
