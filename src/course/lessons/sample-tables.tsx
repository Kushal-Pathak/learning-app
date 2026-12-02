import {
  StudyTable,
} from "@/components/learning";

// Tables reused across the sample lessons.

/** Basic C data types with size, format specifier and example. */
export function DataTypesTable() {
  return (
    <StudyTable
      headers={["Data type", "Size", "Description", "Example"]}
      rows={[
        [<code>char</code>, "1 byte", "Character", <code>'A'</code>],
        [<code>int</code>, "4 bytes", "Integer", 25],
        [
          <code>float</code>,
          "4 bytes",
          "Single-precision floating-point",
          <code>3.14f</code>,
        ],
        [
          <code>double</code>,
          "8 bytes",
          "Double-precision floating-point",
          3.14159,
        ],
        [<code>void</code>, "—", "No value", "—"],
      ]}
      caption="The sizes shown are typical and may vary by system."
    />
  );
}

/** Common printf and scanf format specifiers. */
export function FormatSpecifierTable() {
  return (
    <StudyTable
      headers={["Specifier", "Data type", "Purpose", "Example", "Output"]}
      rows={[
        [<code>%d</code>, <code>int</code>, "Decimal integer", 25, 25],
        [
          <code>%f</code>,
          <code>double</code>,
          "Floating-point",
          3.5,
          "3.500000",
        ],
        [
          <code>%.2f</code>,
          <code>double</code>,
          "Two decimal places",
          3.14159,
          "3.14",
        ],
        [<code>%c</code>, <code>int</code>, "Character", "'A'", "A"],
        [<code>%s</code>, <code>char *</code>, "String", '"Hello"', "Hello"],
        [
          <code>%x</code>,
          <code>unsigned int</code>,
          "Hexadecimal",
          "255u",
          "ff",
        ],
      ]}
      caption="These examples demonstrate printf() format specifiers."
    />
  );
}

/** stdin, stdout and stderr. */
export function StandardStreamsTable() {
  return (
    <StudyTable
      headers={["Stream", "Full name", "Purpose"]}
      rows={[
        [<code>stdin</code>, "Standard input", "Receives input data."],
        [
          <code>stdout</code>,
          "Standard output",
          "Displays normal program output.",
        ],
        [
          <code>stderr</code>,
          "Standard error",
          "Displays diagnostic messages.",
        ],
      ]}
    />
  );
}

/** Formatted compared with unformatted I/O. */
export function ComparisonTable() {
  return (
    <StudyTable
      headers={["Basis", "Formatted I/O", "Unformatted I/O"]}
      rows={[
        [
          <strong>Format specifiers</strong>,
          "Used for value conversions",
          "Not required",
        ],
        [
          <strong>Functions</strong>,
          <code>printf(), scanf()</code>,
          <code>getchar(), putchar()</code>,
        ],
        [
          <strong>Control</strong>,
          "Greater formatting control",
          "Direct character or string operations",
        ],
        [
          <strong>Example</strong>,
          <code>{'printf("%d", 25);'}</code>,
          <code>{"putchar('A');"}</code>,
        ],
      ]}
    />
  );
}
