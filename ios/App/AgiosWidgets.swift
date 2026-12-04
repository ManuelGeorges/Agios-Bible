import WidgetKit
import SwiftUI

struct WidgetProvider {
    static let groupID = "group.com.agios.bible"

    static func widgetStrings() -> [String: Any] {
        guard
            let raw = UserDefaults(suiteName: groupID)?.string(forKey: "nativity_widget_translations"),
            let data = raw.data(using: .utf8),
            let object = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
        else {
            return [:]
        }
        return object
    }

    static func widgetString(for keyPath: String, fallback: String) -> String {
        var current: Any = widgetStrings()
        for key in keyPath.split(separator: ".").map(String.init) {
            guard
                let dictionary = current as? [String: Any],
                let value = dictionary[key]
            else {
                return fallback
            }
            current = value
        }
        return current as? String ?? fallback
    }

    static func currentLanguage() -> String {
        return widgetStrings()["language"] as? String ?? "ar"
    }

    static func todayNativityContent() -> [String: Any]? {
        var cairoCalendar = Calendar(identifier: .gregorian)
        cairoCalendar.timeZone = TimeZone(identifier: "Africa/Cairo") ?? .current
        let today = cairoCalendar.dateComponents([.year, .month, .day], from: Date())
        guard today.year == 2026, today.month == 12, let dayNumber = today.day else {
            return nil
        }

        guard
            let raw = UserDefaults(suiteName: groupID)?.string(forKey: "nativity_advent_data"),
            let data = raw.data(using: .utf8),
            let root = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
            let days = root["days"] as? [[String: Any]],
            let day = days.first(where: { ($0["day"] as? Int) == dayNumber })
        else {
            return nil
        }

        let language = currentLanguage()
        if language == "en" {
            return day["en"] as? [String: Any]
        }
        let translations = day["translations"] as? [String: Any]
        return translations?[language] as? [String: Any]
    }

    static func countdownParts() -> (days: Int, hours: Int, minutes: Int) {
        let calendar = Calendar.current
        let now = Date()
        let month = calendar.component(.month, from: now)
        let day = calendar.component(.day, from: now)
        var year = calendar.component(.year, from: now)
        if month > 1 || (month == 1 && day > 7) {
            year += 1
        }

        var targetComponents = DateComponents()
        targetComponents.year = year
        targetComponents.month = 1
        targetComponents.day = 7
        targetComponents.hour = 0
        targetComponents.minute = 0
        targetComponents.second = 0
        guard let target = calendar.date(from: targetComponents) else {
            return (0, 0, 0)
        }

        let seconds = max(0, Int(target.timeIntervalSince(now)))
        return (seconds / 86400, (seconds % 86400) / 3600, (seconds % 3600) / 60)
    }

    static func formattedNumber(_ value: Int) -> String {
        let formatter = NumberFormatter()
        formatter.locale = Locale(identifier: currentLanguage())
        formatter.numberStyle = .decimal
        return formatter.string(from: NSNumber(value: value)) ?? "\(value)"
    }

    static func countdownUnit(_ unit: String, count: Int) -> String {
        let language = currentLanguage()
        if language == "ar" {
            let lastTwoDigits = count % 100
            if count == 2 {
                if unit == "day" { return "يومان" }
                if unit == "hour" { return "ساعتان" }
                return "دقيقتان"
            }
            if (3...10).contains(lastTwoDigits) {
                if unit == "day" { return "أيام" }
                if unit == "hour" { return "ساعات" }
                return "دقائق"
            }
            if unit == "day" { return count <= 1 ? "يوم" : "يوماً" }
            if unit == "hour" { return "ساعة" }
            return "دقيقة"
        }

        let key = "widgets.\(unit)\(count == 1 ? "_label" : "s_label")"
        return widgetString(for: key, fallback: "\(unit)\(count == 1 ? "" : "s")")
    }

    static func nativityCountdownText() -> String {
        let parts = countdownParts()
        return "\(formattedNumber(parts.days)) \(countdownUnit("day", count: parts.days)) · " +
            "\(formattedNumber(parts.hours)) \(countdownUnit("hour", count: parts.hours)) · " +
            "\(formattedNumber(parts.minutes)) \(countdownUnit("minute", count: parts.minutes))"
    }

    static func nativityBadgeProgress() -> String {
        let count = min(max(UserDefaults(suiteName: groupID)?.integer(forKey: "nativity_badge_count") ?? 0, 0), 8)
        return widgetString(for: "widgets.badge_progress", fallback: "{count} / 8 badges earned")
            .replacingOccurrences(of: "{count}", with: formattedNumber(count))
    }

    static func value(for key: String, default val: String) -> String {
        return UserDefaults(suiteName: groupID)?.string(forKey: key) ?? val
    }

    static func doubleValue(for key: String, default val: Double) -> Double {
        if let str = UserDefaults(suiteName: groupID)?.string(forKey: key), let d = Double(str) {
            return d
        }
        return val
    }
    
    static func hasValue(for key: String) -> Bool {
        return UserDefaults(suiteName: groupID)?.object(forKey: key) != nil
    }
}

struct AgiosColors {
    static let bg = Color(UIColor { (traits) -> UIColor in
        return traits.userInterfaceStyle == .dark ? UIColor(red: 0.10, green: 0.11, blue: 0.12, alpha: 1.0) : .white
    })
    static let text = Color(UIColor { (traits) -> UIColor in
        return traits.userInterfaceStyle == .dark ? .white : UIColor(red: 0.06, green: 0.09, blue: 0.16, alpha: 1.0)
    })
    static let secondaryText = Color(red: 0.58, green: 0.64, blue: 0.72)

    static let verseAccent = Color(red: 0.23, green: 0.51, blue: 0.96)
    static let planAccent = Color(red: 0.93, green: 0.28, blue: 0.60)
    static let questionAccent = Color(red: 0.06, green: 0.73, blue: 0.51)
    static let pointsAccent = Color(red: 0.96, green: 0.62, blue: 0.04)
    static let nativityAccent = Color(red: 0.85, green: 0.47, blue: 0.08)
}

struct WidgetHeader: View {
    let title: String
    let color: Color

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(title)
                .font(.system(size: 13, weight: .bold))
                .foregroundColor(color)
            Rectangle()
                .fill(color)
                .frame(width: 32, height: 2.5)
        }
    }
}

struct VerseWidgetView: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            WidgetHeader(title: "آية اليوم 📖", color: AgiosColors.verseAccent)
            Spacer()
            Text(WidgetProvider.value(for: "verse_text", default: "اُدْعُنِي فِي يَوْمِ الضِّيقِ أُنْقِذْكَ فَتُمَجِّدَنِي."))
                .font(.system(size: 18, weight: .bold))
                .foregroundColor(AgiosColors.text)
                .multilineTextAlignment(.center)
                .minimumScaleFactor(0.5)
                .frame(maxWidth: .infinity)
            Spacer()
            Text(WidgetProvider.value(for: "verse_ref", default: "(مزمور 15:50)"))
                .font(.system(size: 11))
                .foregroundColor(AgiosColors.secondaryText)
                .frame(maxWidth: .infinity)
        }
        .padding(16)
        .background(AgiosColors.bg)
    }
}

struct PlanWidgetView: View {
    var hasPlan: Bool {
        return WidgetProvider.hasValue(for: "plan_title")
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            WidgetHeader(title: "خطة القراءة 📑", color: AgiosColors.planAccent)
            Spacer()
            
            if hasPlan {
                VStack(alignment: .leading, spacing: 6) {
                    Text(WidgetProvider.value(for: "plan_title", default: ""))
                        .font(.system(size: 14, weight: .bold))
                        .foregroundColor(AgiosColors.text)
                        .lineLimit(1)

                    GeometryReader { geo in
                        ZStack(alignment: .leading) {
                            RoundedRectangle(cornerRadius: 5)
                                .fill(AgiosColors.planAccent.opacity(0.15))
                                .frame(height: 8)
                            RoundedRectangle(cornerRadius: 5)
                                .fill(AgiosColors.planAccent)
                                .frame(width: geo.size.width * CGFloat(WidgetProvider.doubleValue(for: "plan_progress", default: 0.0) / 100.0), height: 8)
                        }
                    }
                    .frame(height: 8)

                    HStack {
                        Text("%" + WidgetProvider.value(for: "plan_progress", default: "0"))
                            .font(.system(size: 11, weight: .bold))
                            .foregroundColor(AgiosColors.planAccent)
                        Spacer()
                        Text(WidgetProvider.value(for: "plan_remaining", default: ""))
                            .font(.system(size: 11))
                            .foregroundColor(AgiosColors.secondaryText)
                    }
                }
            } else {
                Text("ليس لديك خطط جارية حالياً")
                    .font(.system(size: 13))
                    .foregroundColor(AgiosColors.secondaryText)
                    .multilineTextAlignment(.center)
                    .frame(maxWidth: .infinity)
            }
            Spacer()
        }
        .padding(16)
        .background(AgiosColors.bg)
    }
}

struct QuestionWidgetView: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            WidgetHeader(title: "سؤال اليوم ❓", color: AgiosColors.questionAccent)
            Spacer()
            Text(WidgetProvider.value(for: "question_text", default: "من هو النبي الذي دخل جوف الحوت؟"))
                .font(.system(size: 15, weight: .bold))
                .foregroundColor(AgiosColors.text)
                .multilineTextAlignment(.center)
                .minimumScaleFactor(0.5)
                .frame(maxWidth: .infinity)
            Spacer()
            Text("التفاصيل")
                .font(.system(size: 12, weight: .bold))
                .padding(.horizontal, 20)
                .padding(.vertical, 6)
                .background(AgiosColors.questionAccent.opacity(0.15))
                .foregroundColor(AgiosColors.questionAccent)
                .cornerRadius(10)
                .frame(maxWidth: .infinity)
        }
        .padding(16)
        .background(AgiosColors.bg)
    }
}

struct PointsWidgetView: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            WidgetHeader(title: "النقاط والـ Streak 🔥", color: AgiosColors.pointsAccent)
            Spacer()
            VStack(spacing: 0) {
                Text(WidgetProvider.value(for: "points_total", default: "17660"))
                    .font(.system(size: 32, weight: .bold))
                    .foregroundColor(AgiosColors.text)
                    .minimumScaleFactor(0.5)
                Text("نقطة")
                    .font(.system(size: 12, weight: .bold))
                    .foregroundColor(AgiosColors.secondaryText)
            }
            .frame(maxWidth: .infinity)
            Spacer()
            Text("سلسلة تفاعل: " + WidgetProvider.value(for: "streak_days", default: "9") + " يوم")
                .font(.system(size: 10, weight: .bold))
                .padding(.horizontal, 10)
                .padding(.vertical, 4)
                .background(AgiosColors.pointsAccent.opacity(0.15))
                .foregroundColor(AgiosColors.pointsAccent)
                .cornerRadius(8)
                .frame(maxWidth: .infinity)
        }
        .padding(16)
        .background(AgiosColors.bg)
    }
}

enum NativityWidgetKind: Equatable {
    case reflection
    case prayer
    case countdown
    case badges
}

struct NativityWidgetView: View {
    let kind: NativityWidgetKind

    private var title: String {
        switch kind {
        case .reflection:
            return WidgetProvider.widgetString(
                for: "widgets.items.nativityReflection.title",
                fallback: "Nativity Reflection of the Day"
            )
        case .prayer:
            return WidgetProvider.widgetString(
                for: "widgets.items.nativityPrayer.title",
                fallback: "Nativity Prayer of the Day"
            )
        case .countdown:
            return WidgetProvider.widgetString(
                for: "widgets.items.nativityCountdown.title",
                fallback: "Nativity Countdown"
            )
        case .badges:
            return WidgetProvider.widgetString(
                for: "widgets.items.christmasBadges.title",
                fallback: "December Nativity Badges"
            )
        }
    }

    private var content: String {
        switch kind {
        case .reflection, .prayer:
            guard let day = WidgetProvider.todayNativityContent() else {
                let key = kind == .reflection
                    ? "widgets.reflection_unavailable"
                    : "widgets.prayer_unavailable"
                return WidgetProvider.widgetString(
                    for: key,
                    fallback: "Available during the December Nativity journey."
                )
            }
            let key = kind == .reflection ? "devotional" : "prayer"
            var text = (day[key] as? String ?? "").replacingOccurrences(of: "**", with: "").trimmingCharacters(in: .whitespacesAndNewlines)
            if kind == .reflection && text.count > 260 {
                text = String(text.prefix(257)).trimmingCharacters(in: .whitespacesAndNewlines) + "..."
            }
            return text
        case .countdown:
            return WidgetProvider.nativityCountdownText()
        case .badges:
            return WidgetProvider.nativityBadgeProgress()
        }
    }

    private var subtitle: String {
        switch kind {
        case .reflection:
            if let day = WidgetProvider.todayNativityContent(), let title = day["title"] as? String {
                return title
            }
            return WidgetProvider.widgetString(
                for: "widgets.nativity_data_unavailable",
                fallback: "Open the Widgets page to sync the Nativity content."
            )
        case .prayer:
            return WidgetProvider.widgetString(for: "widgets.prayer_today_label", fallback: "Today's prayer")
        case .countdown:
            return WidgetProvider.widgetString(
                for: "widgets.countdown_label",
                fallback: "Time until the Nativity feast on January 7"
            )
        case .badges:
            return WidgetProvider.widgetString(
                for: "widgets.badge_challenge_label",
                fallback: "December 2026 Nativity challenge"
            )
        }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            WidgetHeader(title: title, color: AgiosColors.nativityAccent)
            Spacer(minLength: 4)
            Text(content)
                .font(.system(size: kind == .countdown || kind == .badges ? 18 : 15, weight: .semibold))
                .foregroundColor(AgiosColors.text)
                .multilineTextAlignment(kind == .reflection || kind == .prayer ? .leading : .center)
                .lineLimit(kind == .reflection ? 8 : 5)
                .minimumScaleFactor(0.7)
                .frame(maxWidth: .infinity)
            Spacer(minLength: 4)
            Text(subtitle)
                .font(.system(size: 10))
                .foregroundColor(AgiosColors.secondaryText)
                .lineLimit(2)
                .frame(maxWidth: .infinity)
        }
        .padding(16)
        .background(AgiosColors.bg)
        .widgetURL(URL(string: "com.agios.bible://nativity"))
    }
}

@main
struct AgiosWidgetsBundle: WidgetBundle {
    var body: some Widget {
        VerseWidget()
        PlanWidget()
        QuestionWidget()
        PointsWidget()
        NativityReflectionWidget()
        NativityPrayerWidget()
        NativityCountdownWidget()
        ChristmasBadgesWidget()
    }
}

struct VerseWidget: Widget {
    let kind: String = "AgiosVerseWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { _ in VerseWidgetView() }
        .configurationDisplayName("آية اليوم")
        .description("عرض آية اليوم.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct PlanWidget: Widget {
    let kind: String = "AgiosPlanWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { _ in PlanWidgetView() }
        .configurationDisplayName("خطة القراءة")
        .description("متابعة خطتك الحالية.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct QuestionWidget: Widget {
    let kind: String = "AgiosQuestionWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { _ in QuestionWidgetView() }
        .configurationDisplayName("سؤال اليوم")
        .description("سؤال جديد كل يوم.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct PointsWidget: Widget {
    let kind: String = "AgiosPointsWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { _ in PointsWidgetView() }
        .configurationDisplayName("النقاط")
        .description("عرض نقاطك وسلسلة تفاعلك.")
        .supportedFamilies([.systemSmall])
    }
}

struct NativityReflectionWidget: Widget {
    let kind: String = "AgiosNativityReflectionWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: NativityProvider()) { _ in
            NativityWidgetView(kind: .reflection)
        }
        .configurationDisplayName(Text(WidgetProvider.widgetString(
            for: "widgets.items.nativityReflection.title",
            fallback: "Nativity Reflection of the Day"
        )))
        .description(Text(WidgetProvider.widgetString(
            for: "widgets.items.nativityReflection.desc",
            fallback: "Read today's Nativity reflection."
        )))
        .supportedFamilies([.systemMedium, .systemLarge])
    }
}

struct NativityPrayerWidget: Widget {
    let kind: String = "AgiosNativityPrayerWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: NativityProvider()) { _ in
            NativityWidgetView(kind: .prayer)
        }
        .configurationDisplayName(Text(WidgetProvider.widgetString(
            for: "widgets.items.nativityPrayer.title",
            fallback: "Nativity Prayer of the Day"
        )))
        .description(Text(WidgetProvider.widgetString(
            for: "widgets.items.nativityPrayer.desc",
            fallback: "Read today's Nativity prayer."
        )))
        .supportedFamilies([.systemMedium, .systemLarge])
    }
}

struct NativityCountdownWidget: Widget {
    let kind: String = "AgiosNativityCountdownWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: NativityProvider()) { _ in
            NativityWidgetView(kind: .countdown)
        }
        .configurationDisplayName(Text(WidgetProvider.widgetString(
            for: "widgets.items.nativityCountdown.title",
            fallback: "Nativity Countdown"
        )))
        .description(Text(WidgetProvider.widgetString(
            for: "widgets.items.nativityCountdown.desc",
            fallback: "Time remaining until January 7."
        )))
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct ChristmasBadgesWidget: Widget {
    let kind: String = "AgiosChristmasBadgesWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: NativityProvider()) { _ in
            NativityWidgetView(kind: .badges)
        }
        .configurationDisplayName(Text(WidgetProvider.widgetString(
            for: "widgets.items.christmasBadges.title",
            fallback: "December Nativity Badges"
        )))
        .description(Text(WidgetProvider.widgetString(
            for: "widgets.items.christmasBadges.desc",
            fallback: "Track your December challenge badges."
        )))
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> SimpleEntry { SimpleEntry() }
    func getSnapshot(in context: Context, completion: @escaping (SimpleEntry) -> ()) { completion(SimpleEntry()) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<SimpleEntry>) -> ()) {
        completion(Timeline(entries: [SimpleEntry()], policy: .atEnd))
    }
}

struct NativityProvider: TimelineProvider {
    func placeholder(in context: Context) -> SimpleEntry { SimpleEntry() }
    func getSnapshot(in context: Context, completion: @escaping (SimpleEntry) -> ()) { completion(SimpleEntry()) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<SimpleEntry>) -> ()) {
        let nextUpdate = Date().addingTimeInterval(60 * 60)
        completion(Timeline(entries: [SimpleEntry()], policy: .after(nextUpdate)))
    }
}

struct SimpleEntry: TimelineEntry { let date: Date = Date() }