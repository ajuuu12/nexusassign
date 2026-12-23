import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'platform.dart';

typedef J = Map<String, dynamic>;

class ApiError implements Exception {
  ApiError(this.message, [this.status = 0]);
  final String message;
  final int status;
  @override
  String toString() => message;
}

String errorText(Object e) => e is ApiError ? e.message : 'Something went wrong. Please try again.';

final api = Api();
final session = Session();

Future<List<J>> fetchList(String path) async => List<J>.from(await api.get(path));

class Api {
  final _client = http.Client();

  Future<dynamic> get(String path) => _send(http.Request('GET', _uri(path)));
  Future<dynamic> post(String path, [Object? body]) => _json('POST', path, body);
  Future<dynamic> put(String path, [Object? body]) => _json('PUT', path, body);
  Future<dynamic> delete(String path) => _send(http.Request('DELETE', _uri(path)));

  Future<dynamic> upload(String method, String path, J data, List<PickedFile> files) {
    final limit = session.config['maxUploadMb'] as num?;
    if (limit != null && files.fold<int>(0, (total, f) => total + f.bytes.length) > limit * 1000000) throw ApiError('The total upload must be $limit MB or less on the hosted site. Try fewer or compressed files.');
    final r = http.MultipartRequest(method, _uri(path))..fields['data'] = jsonEncode(data);
    for (final f in files) { r.files.add(http.MultipartFile.fromBytes('files', f.bytes, filename: f.name)); }
    return _send(r);
  }

  Future<dynamic> _json(String method, String path, Object? body) {
    final r = http.Request(method, _uri(path))..headers['content-type'] = 'application/json';
    r.body = jsonEncode(body ?? {});
    return _send(r);
  }

  Uri _uri(String path) => Uri.base.resolve('/api$path');

  Future<dynamic> _send(http.BaseRequest r) async {
    final token = session.token;
    if (token != null) r.headers['authorization'] = 'Bearer $token';
    final http.Response res;
    try {
      res = await http.Response.fromStream(await _client.send(r));
    } catch (_) {
      throw ApiError('Could not reach the server. Check your connection and try again.');
    }
    dynamic body;
    try { body = jsonDecode(utf8.decode(res.bodyBytes)); } catch (_) {}
    if (res.statusCode < 300 && body != null) return body;
    if (res.statusCode == 401 && token != null && token == session.token) session.end(expired: true);
    throw ApiError(body is Map && body['error'] is String ? body['error'] : 'The server did not respond as expected. Please try again.', res.statusCode);
  }

  Future<String> fileLink(String id, {bool inline = false}) async => (await post('/files/$id/link', {'inline': inline}))['url'] as String;
  Future<void> download(J file) async => openUrl(await fileLink(file['id']), downloadAs: file['name']);
  Future<void> open(J file) => openProtectedUrl(() => fileLink(file['id'], inline: true));
}

class Session extends ChangeNotifier {
  String? token = readSetting('nexus.token');
  J? user;
  J config = {};
  bool ready = false, expired = false;
  String? startError;
  List<J> notifications = [];
  int _notificationRequest = 0;

  String get role => user?['role'] ?? '';
  int get unread => notifications.where((n) => n['read'] != true).length;

  Future<J> _loadConfig() async {
    final text = await takeBootConfigText();
    if (text != null) {
      try {
        final value = jsonDecode(text);
        if (value is J && value['driver'] is String && value['maxFileMb'] is num &&
            value['demo'] is bool && value['types'] is List && value['studentRegistration'] is bool) {
          return value;
        }
      } catch (_) { /* retry the normal endpoint */ }
    }
    return await api.get('/config') as J;
  }

  Future<void> start() async {
    startError = null;
    ready = false;
    notifyListeners();
    try {
      final startingToken = token;
      // Configuration and the existing session are independent network requests.
      // Do not trust a cached profile or skip server-side session verification.
      await Future.wait<void>([
        _loadConfig().then<void>((value) { config = value; }),
        if (startingToken != null) () async {
          try {
            final profile = await api.get('/me');
            if (token == startingToken) user = profile as J;
          } on ApiError catch (e) {
            if (e.status != 401) rethrow;
          }
        }(),
      ]);
    } on ApiError catch (e) {
      if (e.status != 401) startError = e.message;
    }
    ready = startError == null;
    notifyListeners();
    refreshNotifications();
  }

  Future<void> signIn(String email, String password) async {
    final r = await api.post('/auth/login', {'email': email, 'password': password});
    setToken(r['token']);
    user = r['user'];
    expired = false;
    notifyListeners();
    refreshNotifications();
  }

  void setToken(String? t) { token = t; writeSetting('nexus.token', t); }

  void end({bool expired = false}) {
    if (token == null) return;
    setToken(null);
    user = null;
    notifications = [];
    this.expired = expired;
    notifyListeners();
  }

  Future<void> refreshNotifications() async {
    if (user == null) return;
    final request = ++_notificationRequest;
    final who = user!['id'];
    try {
      final list = List<J>.from(await api.get('/notifications'));
      if (request == _notificationRequest && user?['id'] == who) { notifications = list; notifyListeners(); }
    } catch (_) {/* the next poll tries again */}
  }

  Future<void> markRead([String? id]) async {
    ++_notificationRequest;
    for (final n in notifications) { if (id == null || n['id'] == id) n['read'] = true; }
    notifyListeners();
    try { await api.post('/notifications/read', id == null ? {} : {'id': id}); } catch (_) { await refreshNotifications(); }
  }
}
