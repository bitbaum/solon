/**
 * The statistics offices whose figures Solon reads out of printed yearly books: which files of this
 * repository are written from which books (`pnpm run statistics:printed`). An office joins with a
 * list of its books and of the rows to read (printed-so.ts was the first).
 */
import type { PrintedEdition, PrintedSeries } from "@/lib/statistics/printed/collect";
import { SO_BOOKS, SO_BOOKS_READ, SO_PRINTED, SO_PRINTED_UNITS } from "./printed-so";

export interface PrintedOffice {
  key: string;
  books: readonly PrintedEdition[];
  /** The day every book was fetched, its hash noted and its rows read. */
  read: string;
  /** Each file, one row a place and year and one column a series. */
  files: readonly { file: string; series: readonly PrintedSeries[] }[];
  /** Where the book and page each figure was read on are kept, for the links on the figures. */
  readings: string;
}

export const PRINTED_OFFICES: readonly PrintedOffice[] = [
  {
    key: "so",
    books: SO_BOOKS,
    read: SO_BOOKS_READ,
    files: [
      { file: "data/places/south-ossetia/statistics-office.csv", series: SO_PRINTED },
      {
        file: "data/places/south-ossetia/statistics-office-districts.csv",
        series: SO_PRINTED_UNITS,
      },
    ],
    readings: "src/lib/config/places/so-readings.json",
  },
];
