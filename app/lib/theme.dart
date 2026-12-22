import 'package:flutter/material.dart';

/// A quiet, paper-like palette: every colour is desaturated on purpose.
abstract final class C {
  static const bg = Color(0xFFF7F9F8);
  static const surface = Color(0xFFFFFFFF);
  static const soft = Color(0xFFEAEEEC);
  static const side = Color(0xFFEBF1EE);
  static const line = Color(0xFFDFE4E2);
  static const lineStrong = Color(0xFF8A9693);
  static const ink = Color(0xFF26302E);
  static const muted = Color(0xFF5C6966);

  static const primary = Color(0xFF365F58);
  static const primarySoft = Color(0xFFDDE9E5);

  static const green = Color(0xFF47694C), greenSoft = Color(0xFFE5EDE4);
  static const amber = Color(0xFF7C5E2B), amberSoft = Color(0xFFF3EBDA);
  static const red = Color(0xFF8C4A45), redSoft = Color(0xFFF4E5E2);
  static const blue = Color(0xFF45607C), blueSoft = Color(0xFFE3EAF1);
  static const plum = Color(0xFF6B5470), plumSoft = Color(0xFFEDE6EE);

  /// First, Second and Third Year keep the same colour everywhere.
  static (Color, Color) level(int? l) => switch (l) {
        1 => (green, greenSoft),
        2 => (blue, blueSoft),
        _ => (plum, plumSoft),
      };
}

ThemeData buildTheme() {
  final scheme = ColorScheme.fromSeed(seedColor: C.primary).copyWith(
    primary: C.primary, onPrimary: Colors.white, primaryContainer: C.primarySoft, onPrimaryContainer: C.primary,
    secondary: C.primary, secondaryContainer: C.primarySoft, onSecondaryContainer: C.ink, tertiary: C.primary, tertiaryContainer: C.primarySoft, onTertiaryContainer: C.primary,
    surface: C.surface, onSurface: C.ink, onSurfaceVariant: C.muted, surfaceTint: Colors.transparent,
    surfaceContainerHighest: C.soft, surfaceContainerHigh: C.surface, surfaceContainer: C.surface, surfaceContainerLow: C.surface,
    error: C.red, outline: C.lineStrong, outlineVariant: C.line,
  );
  const r = BorderRadius.all(Radius.circular(8));
  const shape = RoundedRectangleBorder(borderRadius: r);
  const label = TextStyle(fontFamily: 'Plex', fontSize: 14, fontWeight: FontWeight.w600);
  OutlineInputBorder border(Color c, [double w = 1]) => OutlineInputBorder(borderRadius: r, borderSide: BorderSide(color: c, width: w));
  return ThemeData(
    useMaterial3: true, colorScheme: scheme, fontFamily: 'Plex', scaffoldBackgroundColor: C.bg, dividerColor: C.line,
    splashFactory: NoSplash.splashFactory, hoverColor: const Color(0x0A26302E),
    textTheme: const TextTheme(
      headlineSmall: TextStyle(fontSize: 28, height: 1.2, fontWeight: FontWeight.w600, letterSpacing: -0.4),
      titleMedium: TextStyle(fontSize: 17, height: 1.35, fontWeight: FontWeight.w600, letterSpacing: 0),
      bodyLarge: TextStyle(fontSize: 15, height: 1.5, letterSpacing: 0),
      bodyMedium: TextStyle(fontSize: 14, height: 1.5, letterSpacing: 0),
      bodySmall: TextStyle(fontSize: 13, height: 1.45, letterSpacing: 0, color: C.muted),
    ).apply(bodyColor: C.ink, displayColor: C.ink),
    filledButtonTheme: FilledButtonThemeData(style: FilledButton.styleFrom(shape: shape, textStyle: label, minimumSize: const Size(44, 44), padding: const EdgeInsets.symmetric(horizontal: 18))),
    outlinedButtonTheme: OutlinedButtonThemeData(style: OutlinedButton.styleFrom(shape: shape, textStyle: label, foregroundColor: C.ink, side: const BorderSide(color: Color(0xFFC4CDCA)), backgroundColor: C.surface, minimumSize: const Size(44, 44), padding: const EdgeInsets.symmetric(horizontal: 16))),
    textButtonTheme: TextButtonThemeData(style: TextButton.styleFrom(shape: shape, textStyle: label, minimumSize: const Size(44, 44))),
    iconButtonTheme: IconButtonThemeData(style: IconButton.styleFrom(foregroundColor: C.muted, shape: shape, minimumSize: const Size(44, 44))),
    inputDecorationTheme: InputDecorationTheme(
      filled: true, fillColor: C.surface, isDense: true, contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
      border: border(C.lineStrong), enabledBorder: border(C.lineStrong), focusedBorder: border(C.primary, 2),
      hintStyle: const TextStyle(color: C.muted, fontSize: 14), helperMaxLines: 3, errorMaxLines: 3,
    ),
    dialogTheme: const DialogThemeData(barrierColor: Color(0x4D26302E), backgroundColor: C.surface, elevation: 3, shadowColor: Color(0x3326302E), shape: RoundedRectangleBorder(borderRadius: BorderRadius.all(Radius.circular(12)))),
    popupMenuTheme: const PopupMenuThemeData(color: C.surface, elevation: 3, shadowColor: Color(0x3326302E), shape: shape),
    snackBarTheme: const SnackBarThemeData(behavior: SnackBarBehavior.floating, backgroundColor: C.ink, shape: shape, width: 420),
    tooltipTheme: const TooltipThemeData(waitDuration: Duration(milliseconds: 400), decoration: BoxDecoration(color: C.ink, borderRadius: BorderRadius.all(Radius.circular(6)))),
    checkboxTheme: const CheckboxThemeData(side: BorderSide(color: C.lineStrong, width: 1.5)),
    chipTheme: const ChipThemeData(backgroundColor: C.surface, selectedColor: C.primarySoft, side: BorderSide(color: Color(0xFFC4CDCA)), shape: shape, showCheckmark: false, labelStyle: TextStyle(fontFamily: 'Plex', fontSize: 13, color: C.ink)),
    tabBarTheme: const TabBarThemeData(labelColor: C.primary, unselectedLabelColor: C.muted, labelStyle: label, unselectedLabelStyle: TextStyle(fontFamily: 'Plex', fontSize: 14, fontWeight: FontWeight.w500), dividerColor: C.line, indicatorColor: C.primary),
  );
}
