import { dateParts } from "./dates.mjs";

/**
 * Linear time scale shared by the build (node `y`) and the app (year grid).
 * Every month has the same height, so equal spans of time always take the
 * same space on the map, even when nothing happened in between.
 */
export class TimeScale {
  /**
   * @param {object} options
   * @param {number} options.startYear  first year shown (inclusive)
   * @param {number} options.endYear    last year shown (inclusive)
   * @param {number} options.pxPerMonth map pixels per month
   */
  constructor({ startYear, endYear, pxPerMonth }) {
    this.startYear = startYear;
    this.endYear = endYear;
    this.pxPerMonth = pxPerMonth;
  }

  get pxPerYear() {
    return this.pxPerMonth * 12;
  }

  /** Map Y where the timeline starts (1 January of `startYear`). */
  get top() {
    return this.yearY(this.startYear);
  }

  /** Map Y where the timeline ends (1 January after `endYear`). */
  get bottom() {
    return this.yearY(this.endYear + 1);
  }

  /** Map Y of the first day of a month (`month` is 1-12; 13 = next January). */
  monthY(year, month = 1) {
    return ((year - this.startYear) * 12 + (month - 1)) * this.pxPerMonth;
  }

  yearY(year) {
    return this.monthY(year, 1);
  }

  /** Fractional year at a map Y (inverse of `yearY`). */
  yearAt(y) {
    return this.startYear + y / this.pxPerYear;
  }

  /**
   * Map Y of a partial ISO date. Imprecise dates sit in the middle of their
   * period: `2009` -> mid 2009, `2009-10` -> mid October, a full date -> that day.
   */
  dateY(creation) {
    const [year, month, day] = dateParts(creation);

    if (month === undefined) {
      return this.yearY(year) + this.pxPerYear / 2;
    }

    if (day === undefined) {
      return this.monthY(year, month) + this.pxPerMonth / 2;
    }

    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    return this.monthY(year, month) + ((day - 0.5) / daysInMonth) * this.pxPerMonth;
  }

  toJSON() {
    const { startYear, endYear, pxPerMonth } = this;
    return { startYear, endYear, pxPerMonth };
  }
}
