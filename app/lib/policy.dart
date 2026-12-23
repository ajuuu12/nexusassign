import 'api.dart';
import 'format.dart';

String latePolicy(J a) {
  final g = a['graceHours'] as num, per = a['penaltyPerDay'] as num, max = a['maxPenaltyPct'] as num;
  final grace = g > 0 ? 'Work handed in within ${count(g, 'hour')} after the deadline has no penalty. ' : '';
  if (a['acceptLate'] != true) return g == 0 ? 'Submissions close at the deadline.' : '${grace}After that the assignment closes.';
  if (per == 0 || max == 0) return '${grace}Late work is accepted without a penalty.';
  return '$grace${g > 0 ? 'After that' : 'After the deadline'}, each day late takes off ${mark(per)}% of the marks awarded, up to ${mark(max)}%.';
}
