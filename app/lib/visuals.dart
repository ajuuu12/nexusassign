import 'dart:math';
import 'package:flutter/material.dart';
import 'package:intl/intl.dart' show DateFormat;
import 'format.dart';
import 'theme.dart';

class LogoMark extends StatelessWidget {
  const LogoMark({super.key, this.size = 30});
  final double size;
  @override
  Widget build(BuildContext context) => SizedBox.square(dimension: size, child: CustomPaint(painter: _LogoPainter()));
}

class _LogoPainter extends CustomPainter {
  @override
  void paint(Canvas c, Size s) {
    final u = s.width / 32;
    c.drawRRect(RRect.fromRectAndRadius(Offset.zero & s, Radius.circular(8 * u)), Paint()..color = C.primary);
    c.drawPath(Path()..moveTo(9.5 * u, 22.5 * u)..lineTo(9.5 * u, 9.5 * u)..lineTo(22.5 * u, 22.5 * u)..lineTo(22.5 * u, 9.5 * u),
        Paint()..color = Colors.white..style = PaintingStyle.stroke..strokeWidth = 3 * u..strokeCap = StrokeCap.round..strokeJoin = StrokeJoin.round);
  }
  @override
  bool shouldRepaint(_) => false;
}

class Avatar extends StatelessWidget {
  const Avatar(this.name, {super.key, this.size = 36});
  final String name;
  final double size;
  @override
  Widget build(BuildContext context) {
    const tones = [(C.green, C.greenSoft), (C.blue, C.blueSoft), (C.plum, C.plumSoft), (C.amber, C.amberSoft), (C.primary, C.primarySoft)];
    final parts = name.trim().split(RegExp(r'\s+')).where((p) => p.isNotEmpty).toList();
    final letters = parts.isEmpty ? '?' : parts.first.characters.first + (parts.length > 1 ? parts.last.characters.first : '');
    final (fg, bg) = tones[name.codeUnits.fold(0, (a, b) => a + b) % tones.length];
    return ExcludeSemantics(child: Container(width: size, height: size, alignment: Alignment.center, decoration: BoxDecoration(color: bg, shape: BoxShape.circle), child: Text(letters.toUpperCase(), style: TextStyle(color: fg, fontSize: size * .36, height: 1, fontWeight: FontWeight.w600))));
  }
}

class Person extends StatelessWidget {
  const Person(this.name, this.detail, {super.key});
  final String name, detail;
  @override
  Widget build(BuildContext context) => Row(mainAxisSize: MainAxisSize.min, children: [
        Avatar(name), const SizedBox(width: 12),
        Flexible(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Text(name, style: const TextStyle(fontWeight: FontWeight.w600)), if (detail.isNotEmpty) Text(detail, style: const TextStyle(color: C.muted, fontSize: 13))])),
      ]);
}

/// Tear-off calendar tile; tinted when the date is close, grey once it has passed.
class DateTile extends StatelessWidget {
  const DateTile(this.iso, {super.key});
  final String iso;
  @override
  Widget build(BuildContext context) {
    final d = local(iso), left = d.difference(DateTime.now());
    final (fg, bg) = left.isNegative ? (C.muted, C.soft) : left.inHours < 48 ? (C.amber, C.amberSoft) : (C.primary, C.primarySoft);
    return ExcludeSemantics(
      child: Container(
        width: 46, clipBehavior: Clip.antiAlias, decoration: BoxDecoration(color: C.surface, borderRadius: BorderRadius.circular(8), border: Border.all(color: C.line)),
        child: Column(children: [
          Container(width: 46, color: bg, padding: const EdgeInsets.symmetric(vertical: 2), alignment: Alignment.center, child: Text(DateFormat('MMM').format(d), style: TextStyle(color: fg, fontSize: 11.5, height: 1.3, fontWeight: FontWeight.w600))),
          Padding(padding: const EdgeInsets.symmetric(vertical: 4), child: Text('${d.day}', style: const TextStyle(fontSize: 18, height: 1.15, fontWeight: FontWeight.w600))),
        ]),
      ),
    );
  }
}

class Meter extends StatelessWidget {
  const Meter(this.done, this.total, {super.key, this.color = C.primary, this.width = 104, this.label});
  final num done, total;
  final Color color;
  final double width;
  final String? label;
  @override
  Widget build(BuildContext context) => Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(label ?? '$done of $total'), const SizedBox(height: 5),
        SizedBox(width: width, child: Bar(total == 0 ? 0 : done / total, color: color)),
      ]);
}

class Bar extends StatelessWidget {
  const Bar(this.value, {super.key, this.color = C.primary, this.height = 5});
  final double value, height;
  final Color color;
  @override
  Widget build(BuildContext context) => ExcludeSemantics(
        child: Container(height: height, alignment: Alignment.centerLeft, decoration: BoxDecoration(color: C.soft, borderRadius: BorderRadius.circular(9)),
            child: FractionallySizedBox(widthFactor: value.clamp(0, 1).toDouble(), heightFactor: 1, child: DecoratedBox(decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(9))))),
      );
}

/// Big number on a tinted card; the whole card is the link.
class Tile extends StatelessWidget {
  const Tile({super.key, required this.value, required this.label, required this.icon, required this.colors, this.onTap});
  final String value, label;
  final IconData icon;
  final (Color, Color) colors;
  final VoidCallback? onTap;
  @override
  Widget build(BuildContext context) => Material(
        color: colors.$2, borderRadius: BorderRadius.circular(12), clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.fromLTRB(20, 18, 16, 18),
            child: Row(children: [
              Expanded(child: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(value, style: TextStyle(fontSize: 32, height: 1.15, fontWeight: FontWeight.w600, color: colors.$1)), const SizedBox(height: 2),
                Text(label, style: const TextStyle(fontWeight: FontWeight.w500)),
              ])),
              Icon(icon, color: colors.$1, size: 26),
            ]),
          ),
        ),
      );
}

/// Equal-width columns that stack on phones.
class Tiles extends StatelessWidget {
  const Tiles(this.children, {super.key});
  final List<Widget> children;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 22),
        child: LayoutBuilder(builder: (_, b) {
          final minWidth = children.length == 3 ? 218 : 155;
          final n = b.maxWidth >= (minWidth + 16) * children.length - 16
              ? children.length
              : (children.length.isEven && b.maxWidth >= 326 ? 2 : 1);
          return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            for (var i = 0; i < children.length; i += n) ...[
              if (i > 0) const SizedBox(height: 12),
              if (n == 1) children[i] else IntrinsicHeight(
                child: Row(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                  for (var j = 0; j < n; j++) ...[
                    if (j > 0) const SizedBox(width: 16),
                    Expanded(child: children[i + j]),
                  ],
                ]),
              ),
            ],
          ]);
        }),
      );
}

/// Sign-in artwork: a marked sheet of ruled paper, the thing this product is about.
class PaperArt extends StatelessWidget {
  const PaperArt({super.key});
  @override
  Widget build(BuildContext context) => ExcludeSemantics(
        child: SizedBox(
          width: 440, height: 400,
          child: Stack(children: [
            Positioned(left: 74, top: 20, child: Transform.rotate(angle: .07, child: const _Sheet(back: true))),
            Positioned(left: 40, top: 14, child: Transform.rotate(angle: -.035, child: const _Sheet())),
            Positioned(right: 0, bottom: 26, child: _Slip()),
          ]),
        ),
      );
}

const _shadow = [BoxShadow(color: Color(0x14263A35), blurRadius: 18, offset: Offset(0, 6))];

class _Sheet extends StatelessWidget {
  const _Sheet({this.back = false});
  final bool back;
  @override
  Widget build(BuildContext context) => Container(width: 280, height: 350, decoration: BoxDecoration(color: back ? const Color(0xFFF3F6F4) : C.surface, borderRadius: BorderRadius.circular(6), boxShadow: _shadow), child: back ? null : CustomPaint(painter: _SheetPainter()));
}

class _SheetPainter extends CustomPainter {
  @override
  void paint(Canvas c, Size s) {
    final rule = Paint()..color = const Color(0xFFDCE5EA)..strokeWidth = 1;
    for (var y = 62.0; y < s.height - 12; y += 24) { c.drawLine(Offset(0, y), Offset(s.width, y), rule); }
    c.drawLine(const Offset(42, 0), Offset(42, s.height), Paint()..color = const Color(0xFFE3C9C5)..strokeWidth = 1.2);
    // pen strokes: words of uneven length along each rule
    final ink = Paint()..color = const Color(0xFF5B7089)..style = PaintingStyle.stroke..strokeWidth = 1.7..strokeCap = StrokeCap.round..strokeJoin = StrokeJoin.round;
    final r = Random(7);
    for (var row = 0; row < 11; row++) {
      final y = 58.0 + row * 24, end = row == 0 ? 150.0 : row == 5 || row == 10 ? 140.0 + r.nextInt(50) : s.width - 24 - r.nextInt(24);
      if (row == 1) continue;
      var x = 54.0;
      while (x < end) {
        final word = 16 + r.nextDouble() * 30, p = Path()..moveTo(x, y);
        for (var k = x; k < min(x + word, end + 8); k += 5) { final up = r.nextDouble() < .22 ? 13.0 : 6.5; p.cubicTo(k + 1, y - up, k + 4, y - up, k + 5, y - r.nextDouble()); }
        c.drawPath(p, ink);
        x += word + 9;
      }
    }
    // the examiner's mark
    final red = Paint()..color = const Color(0xFFA9635C)..style = PaintingStyle.stroke..strokeWidth = 2.2..strokeCap = StrokeCap.round;
    c.drawArc(Rect.fromCenter(center: const Offset(232, 34), width: 58, height: 42), -.4, 6.0, false, red);
    final t = TextPainter(text: const TextSpan(text: '18/20', style: TextStyle(fontFamily: 'Plex', fontSize: 16, fontWeight: FontWeight.w600, color: Color(0xFFA9635C))), textDirection: TextDirection.ltr)..layout();
    t.paint(c, Offset(232 - t.width / 2, 34 - t.height / 2));
  }
  @override
  bool shouldRepaint(_) => false;
}

class _Slip extends StatelessWidget {
  @override
  Widget build(BuildContext context) => Container(
        width: 226, padding: const EdgeInsets.all(16), decoration: BoxDecoration(color: C.surface, borderRadius: BorderRadius.circular(10), boxShadow: _shadow),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: const [
          Text('Stacks and queues', style: TextStyle(fontWeight: FontWeight.w600)), Text('Due tomorrow, 5:00 PM', style: TextStyle(color: C.muted, fontSize: 13)), SizedBox(height: 10),
          Bar(.83), SizedBox(height: 6), Text('5 of 6 submitted', style: TextStyle(fontSize: 13)),
        ]),
      );
}
