import 'package:intl/intl.dart';

DateTime local(String iso) => DateTime.parse(iso).toLocal();
String day(String? iso) => iso == null ? '' : DateFormat('d MMM yyyy').format(local(iso));
String when(String? iso) => iso == null ? '' : DateFormat(local(iso).year == DateTime.now().year ? 'EEE d MMM, h:mm a' : 'd MMM yyyy, h:mm a').format(local(iso));

/// "in 3 days", "2 hours ago"
String relative(String iso) {
  final d = local(iso).difference(DateTime.now()), a = d.abs();
  final s = a.inMinutes < 1 ? 'a moment' : a.inMinutes < 60 ? _n(a.inMinutes, 'minute') : a.inHours < 48 ? _n(a.inHours, 'hour') : _n((a.inHours / 24).round(), 'day');
  return d.isNegative ? '$s ago' : 'in $s';
}

String _n(int n, String unit) => '$n $unit${n == 1 ? '' : 's'}';
String count(num n, String one, [String? many]) => '$n ${n == 1 ? one : many ?? '${one}s'}';
String mark(num? n) => n == null ? '' : n == n.roundToDouble() ? n.toInt().toString() : n.toStringAsFixed(2).replaceFirst(RegExp(r'0$'), '');
String fileSize(num b) => b < 1024 ? '$b B' : b < 1048576 ? '${(b / 1024).round()} KB' : '${(b / 1048576).toStringAsFixed(1)} MB';
String greeting() => switch (DateTime.now().hour) { < 12 => 'Good morning', < 17 => 'Good afternoon', _ => 'Good evening' };
String levelName(int? l) => switch (l) { 1 => 'First Year', 2 => 'Second Year', 3 => 'Third Year', _ => '' };
String percent(num? v) => '${((v ?? 0) * 100).round()}%';
