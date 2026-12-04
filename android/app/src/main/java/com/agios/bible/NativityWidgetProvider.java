package com.agios.bible;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.util.Log;
import android.widget.RemoteViews;
import org.json.JSONObject;

abstract class NativityWidgetProvider extends AppWidgetProvider {
    enum WidgetType {
        REFLECTION,
        PRAYER,
        COUNTDOWN,
        BADGES
    }

    abstract WidgetType getWidgetType();

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] widgetIds) {
        for (int widgetId : widgetIds) {
            updateWidget(context, manager, widgetId);
        }
    }

    private void updateWidget(Context context, AppWidgetManager manager, int widgetId) {
        try {
            String lang = DataHelper.getLang(context);
            boolean isDark = DataHelper.isDarkTheme(context);
            WidgetType type = getWidgetType();
            RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.nativity_widget);

            String title;
            String content;
            String subtitle;
            switch (type) {
                case REFLECTION:
                case PRAYER:
                    JSONObject day = DataHelper.getTodayNativityDay(context);
                    boolean isReflection = type == WidgetType.REFLECTION;
                    title = TranslationHelper.getString(
                            context,
                            isReflection ? "widgets.items.nativityReflection.title" : "widgets.items.nativityPrayer.title",
                            isReflection ? "Nativity Reflection of the Day" : "Nativity Prayer of the Day");
                    if (day == null) {
                        content = TranslationHelper.getString(
                                context,
                                isReflection ? "widgets.reflection_unavailable" : "widgets.prayer_unavailable",
                                "Available during the December Nativity journey.");
                        subtitle = TranslationHelper.getString(context, "widgets.nativity_data_unavailable",
                                "Open the Widgets page to sync the Nativity content.");
                    } else {
                        content = day.optString(isReflection ? "devotional" : "prayer");
                        content = content.replace("**", "").trim();
                        if (isReflection && content.length() > 260) {
                            content = content.substring(0, 257).trim() + "...";
                        }
                        subtitle = isReflection
                                ? day.optString("title")
                                : TranslationHelper.getString(context, "widgets.prayer_today_label", "Prayer for today");
                    }
                    break;
                case COUNTDOWN:
                    title = TranslationHelper.getString(context, "widgets.items.nativityCountdown.title",
                            "Nativity Countdown");
                    long[] remaining = DataHelper.getNativityCountdown();
                    String days = String.valueOf(remaining[0]);
                    String hours = String.valueOf(remaining[1]);
                    String minutes = String.valueOf(remaining[2]);
                    if (lang.equals("ar")) {
                        days = DataHelper.toArabicNumbers((int) remaining[0]);
                        hours = DataHelper.toArabicNumbers((int) remaining[1]);
                        minutes = DataHelper.toArabicNumbers((int) remaining[2]);
                    }
                    String daysLabel = getCountdownUnit(context, lang, remaining[0], "day");
                    String hoursLabel = getCountdownUnit(context, lang, remaining[1], "hour");
                    String minutesLabel = getCountdownUnit(context, lang, remaining[2], "minute");
                    content = days + " " + daysLabel + " · " + hours + " " + hoursLabel
                            + " · " + minutes + " " + minutesLabel;
                    subtitle = TranslationHelper.getString(context, "widgets.countdown_label",
                            "Countdown to the Nativity feast (January 7)");
                    break;
                case BADGES:
                    title = TranslationHelper.getString(context, "widgets.items.christmasBadges.title",
                            "December Nativity Badges");
                    SharedPreferences cache = context.getSharedPreferences("AgiosWidgetCache", Context.MODE_PRIVATE);
                    int count = Math.max(0, Math.min(8, cache.getInt("nativityBadgeCount", 0)));
                    String countText = lang.equals("ar") ? DataHelper.toArabicNumbers(count) : String.valueOf(count);
                    content = TranslationHelper.getString(context, "widgets.badge_progress", "{count} / 8 earned")
                            .replace("{count}", countText);
                    subtitle = TranslationHelper.getString(context, "widgets.badge_challenge_label",
                            "December 2026 Nativity challenge");
                    break;
                default:
                    Log.e("AgiosNativityWidget", "Unsupported Nativity widget type: " + type);
                    return;
            }

            int bgRes = isDark ? R.drawable.widget_bg_dark : R.drawable.widget_bg_light;
            views.setInt(R.id.widget_root, "setBackgroundResource", bgRes);
            views.setTextColor(R.id.widget_title,
                    isDark ? Color.parseColor("#FCD34D") : Color.parseColor("#92400E"));
            views.setInt(R.id.widget_divider, "setBackgroundColor", Color.parseColor("#D97706"));
            views.setTextColor(R.id.widget_content,
                    isDark ? Color.parseColor("#F8FAFC") : Color.parseColor("#0F172A"));
            views.setTextColor(R.id.widget_subtitle,
                    isDark ? Color.parseColor("#CBD5E1") : Color.parseColor("#64748B"));
            views.setTextViewText(R.id.widget_title, title);
            views.setTextViewText(R.id.widget_content, content);
            views.setTextViewText(R.id.widget_subtitle, subtitle);

            Intent intent = new Intent(context, MainActivity.class);
            intent.putExtra("deepLink", "/nativity");
            intent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            PendingIntent pendingIntent = PendingIntent.getActivity(
                    context,
                    widgetId + 400,
                    intent,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            views.setOnClickPendingIntent(R.id.widget_root, pendingIntent);
            manager.updateAppWidget(widgetId, views);
        } catch (Exception e) {
            Log.e("AgiosNativityWidget", "Could not update " + getWidgetType() + " widget", e);
        }
    }

    private String getCountdownUnit(Context context, String lang, long count, String unit) {
        if (lang.equals("ar")) {
            long lastTwoDigits = count % 100;
            if (count == 2) {
                if (unit.equals("day")) return "يومان";
                if (unit.equals("hour")) return "ساعتان";
                return "دقيقتان";
            }
            if (lastTwoDigits >= 3 && lastTwoDigits <= 10) {
                if (unit.equals("day")) return "أيام";
                if (unit.equals("hour")) return "ساعات";
                return "دقائق";
            }
            if (unit.equals("day")) return count <= 1 ? "يوم" : "يوماً";
            if (unit.equals("hour")) return "ساعة";
            return "دقيقة";
        }

        String key = unit + (count == 1 ? "_label" : "s_label");
        String fallback = unit + (count == 1 ? "" : "s");
        return TranslationHelper.getString(context, "widgets." + key, fallback);
    }
}
