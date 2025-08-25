import Papa from "papaparse";
import type { CSVData } from "../types";

export const fetchAndParseCSV = async (
  url: string
): Promise<CSVData & { csvContent: string; filename: string }> => {
  try {
    // Validate URL
    const urlPattern = /^https?:\/\/.+/;
    if (!urlPattern.test(url)) {
      throw new Error("Please provide a valid HTTP/HTTPS URL");
    }

    // Fetch CSV data
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(
        `Failed to fetch CSV: ${response.status} ${response.statusText}`
      );
    }

    const csvText = await response.text();

    // Parse CSV
    const parseResult = Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      transformHeader: (header: string) => header.trim(),
    });

    if (parseResult.errors.length > 0) {
      console.warn("CSV parsing warnings:", parseResult.errors);
    }

    const rawData = parseResult.data as any[];
    if (rawData.length === 0) {
      throw new Error("CSV file appears to be empty or invalid");
    }

    // Extract headers
    const headers = Object.keys(rawData[0]);

    // Convert to rows format
    const rows = rawData.map((row) => headers.map((header) => row[header]));

    // Extract filename from URL
    const urlParts = url.split("/");
    const filename = urlParts[urlParts.length - 1] || "data.csv";

    return {
      headers,
      rows,
      rawData,
      csvContent: csvText,
      filename,
    };
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("An unexpected error occurred while processing the CSV");
  }
};

export const getDataSummary = (csvData: CSVData): string => {
  const { headers, rows } = csvData;
  const rowCount = rows.length;
  const columnCount = headers.length;

  // Get sample of data types for each column
  const columnTypes = headers.map((header) => {
    const sampleValues = rows
      .slice(0, 10)
      .map((row) => row[headers.indexOf(header)]);
    const types = sampleValues.map((val) => {
      if (val === null || val === undefined) return "null";
      if (typeof val === "number") return "number";
      if (typeof val === "boolean") return "boolean";
      if (typeof val === "string") {
        // Check if it looks like a date
        if (!isNaN(Date.parse(val))) return "date";
        return "string";
      }
      return "unknown";
    });

    // Get most common type
    const typeCount = types.reduce((acc, type) => {
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(typeCount).sort(([, a], [, b]) => b - a)[0][0];
  });

  return `Dataset contains ${rowCount} rows and ${columnCount} columns.\n\nColumns:\n${headers
    .map((header, i) => `- ${header} (${columnTypes[i]})`)
    .join("\n")}`;
};
