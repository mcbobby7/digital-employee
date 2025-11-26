export class DateHelpers {
  public static parseISO(dateString: string): Date {
    return new Date(dateString);
  }

  public static isOverdue(deadline: Date, now: Date = new Date()): boolean {
    return deadline < now;
  }

  public static hoursBetween(start: Date, end: Date): number {
    return (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  }

  public static daysBetween(start: Date, end: Date): number {
    return this.hoursBetween(start, end) / 24;
  }

  public static formatDate(date: Date): string {
    return date.toISOString();
  }

  public static addHours(date: Date, hours: number): Date {
    const result = new Date(date);
    result.setHours(result.getHours() + hours);
    return result;
  }

  public static parseFuzzyDate(
    text: string,
    referenceDate: Date = new Date()
  ): Date | null {
    // Simple fuzzy date parsing
    const lowerText = text.toLowerCase().trim();

    // Handle "today", "eod", "end of day"
    if (
      lowerText.includes("today") ||
      lowerText.includes("eod") ||
      lowerText.includes("end of day")
    ) {
      const today = new Date(referenceDate);
      today.setHours(17, 0, 0, 0); // 5 PM
      return today;
    }

    // Handle "tomorrow"
    if (lowerText.includes("tomorrow")) {
      const tomorrow = new Date(referenceDate);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(17, 0, 0, 0);
      return tomorrow;
    }

    // Handle "end of week", "end of the week"
    if (
      lowerText.includes("end of week") ||
      lowerText.includes("end of the week")
    ) {
      const endOfWeek = new Date(referenceDate);
      const daysUntilFriday = (5 - endOfWeek.getDay() + 7) % 7;
      endOfWeek.setDate(endOfWeek.getDate() + daysUntilFriday);
      endOfWeek.setHours(17, 0, 0, 0);
      return endOfWeek;
    }

    // Handle specific weekdays
    const weekdays = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ];
    for (let i = 0; i < weekdays.length; i++) {
      if (lowerText.includes(weekdays[i])) {
        const targetDay = new Date(referenceDate);
        const currentDay = targetDay.getDay();
        const daysUntilTarget = (i - currentDay + 7) % 7;
        // If it's the same day, assume next week
        const daysToAdd = daysUntilTarget === 0 ? 7 : daysUntilTarget;
        targetDay.setDate(targetDay.getDate() + daysToAdd);
        targetDay.setHours(17, 0, 0, 0);
        return targetDay;
      }
    }

    // Handle specific times like "1pm", "11pm"
    const timeMatch = lowerText.match(/(\d{1,2})\s*(am|pm)/);
    if (timeMatch) {
      const result = new Date(referenceDate);
      let hours = parseInt(timeMatch[1]);
      if (timeMatch[2] === "pm" && hours !== 12) hours += 12;
      if (timeMatch[2] === "am" && hours === 12) hours = 0;
      result.setHours(hours, 0, 0, 0);
      return result;
    }

    // Try to parse as ISO date
    try {
      const parsed = new Date(text);
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }
    } catch {
      // Ignore parse errors
    }

    return null;
  }
}

// Export convenience functions
export const parseISO = DateHelpers.parseISO.bind(DateHelpers);
export const isOverdue = DateHelpers.isOverdue.bind(DateHelpers);
export const hoursBetween = DateHelpers.hoursBetween.bind(DateHelpers);
export const daysBetween = DateHelpers.daysBetween.bind(DateHelpers);
export const formatDate = DateHelpers.formatDate.bind(DateHelpers);
export const addHours = DateHelpers.addHours.bind(DateHelpers);
export const parseFuzzyDate = DateHelpers.parseFuzzyDate.bind(DateHelpers);
