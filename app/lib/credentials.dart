import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'api.dart';
import 'platform.dart';
import 'theme.dart';
import 'widgets.dart';

String generatePassword() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  final random = Random.secure();
  return List.generate(16, (_) => alphabet[random.nextInt(alphabet.length)]).join();
}

class InitialPassword extends StatelessWidget {
  const InitialPassword(this.controller, {super.key});
  final TextEditingController controller;

  @override
  Widget build(BuildContext context) => Labelled(
    'Password',
    Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Semantics(
          label: 'Password',
          child: KeyboardAwareInput(child: TextField(controller: controller, scrollPadding: const EdgeInsets.all(24), autocorrect: false, enableSuggestions: false, autofillHints: null)),
        ),
        Wrap(
          spacing: 4,
          children: [
            TextButton.icon(
              style: TextButton.styleFrom(padding: const EdgeInsets.symmetric(horizontal: 6)),
              onPressed: () => controller.text = generatePassword(),
              icon: const Icon(Icons.refresh, size: 18),
              label: const Text('Generate'),
            ),
            ValueListenableBuilder(valueListenable: controller, builder: (_, value, _) => _Copy(value.text)),
          ],
        ),
      ],
    ),
    help: 'Use the generated password or enter your own (8–100 characters).',
  );
}

// Feedback belongs inside the dialog. A page snackbar can be hidden behind it.
class _Copy extends StatefulWidget {
  const _Copy(this.text, {this.all = false});
  final String text;
  final bool all;
  @override
  State<_Copy> createState() => _CopyState();
}

class _CopyState extends State<_Copy> {
  bool copied = false, failed = false;

  @override
  void didUpdateWidget(_Copy oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.text != widget.text) copied = failed = false;
  }

  Future<void> copy() async {
    final value = widget.text;
    try {
      await Clipboard.setData(ClipboardData(text: value));
      if (!mounted || widget.text != value) return;
      setState(() {
        copied = true;
        failed = false;
      });
    } catch (_) {
      if (!mounted || widget.text != value) return;
      setState(() {
        copied = false;
        failed = true;
      });
    }
  }

  @override
  Widget build(BuildContext context) => Column(
    mainAxisSize: MainAxisSize.min,
    crossAxisAlignment: CrossAxisAlignment.start,
    children: [
      TextButton.icon(
        style: TextButton.styleFrom(padding: const EdgeInsets.symmetric(horizontal: 6)),
        icon: Icon(copied ? Icons.check : Icons.copy_outlined, size: 17),
        label: Semantics(
          liveRegion: true,
          child: Stack(
            alignment: Alignment.centerLeft,
            children: [
              Opacity(opacity: copied ? 0 : 1, child: Text(widget.all ? 'Copy all details' : 'Copy password')),
              if (copied) const Text('Copied'),
            ],
          ),
        ),
        onPressed: widget.text.isEmpty ? null : copy,
      ),
      if (failed) const Text('Select the text and copy it manually.', style: TextStyle(color: C.red)),
    ],
  );
}

Future<void> showPasswords(BuildContext context, List<J> rows) => showDialog<void>(
  context: context,
  barrierDismissible: false,
  builder: (c) => AlertDialog(
    insetPadding: const EdgeInsets.all(16),
    title: const Text('Sign-in details', style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600)),
    scrollable: true,
    content: SizedBox(
      width: 460,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            rows.length == 1
                ? 'Save this password before closing. Share it privately with the account holder.'
                : 'Save these passwords before closing. Each student should receive only their own details.',
          ),
          for (final row in rows) ...[
            const Divider(height: 28),
            SelectableText(row['name'], style: const TextStyle(fontWeight: FontWeight.w600)),
            SelectableText(row['email']),
            const SizedBox(height: 10),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(color: C.side, borderRadius: BorderRadius.circular(8)),
              child: Wrap(
                alignment: WrapAlignment.spaceBetween,
                crossAxisAlignment: WrapCrossAlignment.center,
                spacing: 8,
                children: [
                  SelectableText(row['password'], style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
                  _Copy(row['password']),
                ],
              ),
            ),
          ],
        ],
      ),
    ),
    actions: [
      _Copy(rows.map((r) => '${r['name']}\t${r['email']}\t${r['password']}').join('\n'), all: true),
      if (rows.length > 1)
        TextButton(
          onPressed: () => saveText(
            'sign-in details.csv',
            'Name,Email,Password\n${rows.map((r) => '"${'${r['name']}'.replaceAll('"', '""')}",${r['email']},${r['password']}').join('\n')}',
          ),
          child: const Text('Download CSV'),
        ),
      FilledButton(onPressed: () => Navigator.pop(c), child: const Text('Done')),
    ],
  ),
);
