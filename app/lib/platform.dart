import 'dart:async';
import 'dart:js_interop';
import 'dart:typed_data';
import 'package:web/web.dart' as web;

class PickedFile {
  PickedFile(this.name, this.bytes);
  final String name;
  final Uint8List bytes;
  String get ext => name.contains('.') ? name.split('.').last.toLowerCase() : '';
}

bool pageVisible() => !web.document.hidden;

String? readSetting(String key) {
  try { return web.window.localStorage.getItem(key); } catch (_) { return null; }
}

void writeSetting(String key, String? value) {
  try {
    if (value == null) { web.window.localStorage.removeItem(key); } else { web.window.localStorage.setItem(key, value); }
  } catch (_) {/* private browsing: stay signed in for this tab only */}
}

/// Opens the browser's file chooser.
Future<List<PickedFile>> pickFiles({List<String> types = const [], bool multiple = true, bool photos = false, bool camera = false}) {
  final done = Completer<List<PickedFile>>();
  final input = web.HTMLInputElement()
    ..type = 'file'
    ..multiple = multiple
    ..accept = photos
        ? types.map((t) => t == 'jpg' || t == 'jpeg' ? 'image/jpeg' : 'image/$t').toSet().join(',')
        : types.map((t) => '.$t').join(',')
    ..style.display = 'none';
  if (camera) input.setAttribute('capture', 'environment');
  web.document.body!.append(input);
  void finish(List<PickedFile> v) { if (!done.isCompleted) done.complete(v); input.remove(); }
  input.addEventListener('cancel', ((web.Event _) => finish([])).toJS);
  input.addEventListener('change', ((web.Event _) { _read(input).then(finish, onError: (_) => finish([])); }).toJS);
  input.click();
  return done.future;
}

Future<List<PickedFile>> _read(web.HTMLInputElement input) async {
  final files = input.files, out = <PickedFile>[];
  for (var i = 0; i < (files?.length ?? 0); i++) {
    final f = files!.item(i)!;
    out.add(PickedFile(f.name, (await f.arrayBuffer().toDart).toDart.asUint8List()));
  }
  return out;
}

void openUrl(String url, {String? downloadAs}) {
  final a = web.HTMLAnchorElement()..href = url;
  if (downloadAs != null) { a.download = downloadAs; } else { a.target = '_blank'; a.rel = 'noopener'; }
  web.document.body!.append(a);
  a.click();
  a.remove();
}

void saveText(String name, String text) {
  final url = web.URL.createObjectURL(web.Blob([text.toJS].toJS, web.BlobPropertyBag(type: 'text/csv;charset=utf-8')));
  openUrl(url, downloadAs: name);
  Timer(const Duration(seconds: 10), () => web.URL.revokeObjectURL(url));
}

/// Reserve a browser tab synchronously from the user's click. Signed links
/// arrive asynchronously and mobile browsers otherwise block the preview.
Future<void> openProtectedUrl(Future<String> Function() resolve) async {
  final preview = web.window.open('about:blank', '_blank');
  if (preview != null) preview.opener = null;
  try {
    final url = await resolve();
    if (preview != null && !preview.closed) {
      preview.location.replace(url);
    } else {
      web.window.location.assign(url);
    }
  } catch (_) {
    preview?.close();
    rethrow;
  }
}

// Recover when a deployment replaces an older lazy-loaded web module.
void reloadApp() => web.window.location.reload();

@JS('nexusBootConfig')
external JSPromise<JSString?>? get _bootConfig;
@JS('nexusBootConfig')
external set _bootConfig(JSPromise<JSString?>? value);

// Consume the public, same-origin settings once per document. A failed or
// missing early fetch falls back to the usual API request and retry behavior.
Future<String?> takeBootConfigText() async {
  try {
    final pending = _bootConfig;
    _bootConfig = null;
    if (pending == null) return null;
    return (await pending.toDart)?.toDart;
  } catch (_) { return null; }
}
