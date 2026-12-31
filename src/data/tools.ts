export type CategoryId =
  | 'image'
  | 'pdf'
  | 'text'
  | 'developer'
  | 'converters'
  | 'design'
  | 'security';

export interface FaqItem {
  q: string;
  a: string;
}

export interface Tool {
  slug: string;
  name: string;
  short: string;
  category: CategoryId;
  title: string;
  description: string;
  h1: string;
  intro: string;
  howTo: string[];
  details: string[];
  limits: string[];
  faq: FaqItem[];
  related: string[];
  keywords: string[];
}

export const CATEGORIES: Record<
  CategoryId,
  { name: string; description: string; title: string }
> = {
  image: {
    name: 'Image tools',
    title: 'Free Image Tools — Compress, Resize, Convert, HEIC, EXIF',
    description:
      'Compress, resize, and convert images in your browser. Convert HEIC to JPG and strip photo metadata without uploading files.',
  },
  pdf: {
    name: 'PDF tools',
    title: 'Free PDF Tools — Merge and Split PDF in Your Browser',
    description:
      'Merge or split PDF files locally in your browser. No upload, no account, and no watermark.',
  },
  text: {
    name: 'Text tools',
    title: 'Free Text Tools — Word Counter and Case Converter',
    description:
      'Count words and characters, convert text case, and clean up writing tasks in your browser.',
  },
  developer: {
    name: 'Developer tools',
    title: 'Free Developer Tools — JSON, YAML, CSV, Base64, UUID',
    description:
      'Format JSON and XML, convert YAML and CSV, decode Base64, compare JSON, and generate UUIDs locally.',
  },
  converters: {
    name: 'Converters',
    title: 'Free Online Converters — Temperature, Time, Data Formats',
    description:
      'Convert temperature, Unix timestamps, YAML, CSV, Base64, and image formats without sending data to a server.',
  },
  design: {
    name: 'Design tools',
    title: 'Free Color Converter and Contrast Checker',
    description:
      'Convert HEX, RGB, and HSL colors and check WCAG contrast ratios in your browser.',
  },
  security: {
    name: 'Security tools',
    title: 'Free Password Generator — Strong Passwords and Passphrases',
    description:
      'Generate strong passwords and passphrases in your browser with the Web Crypto API. Nothing is sent to a server.',
  },
};

export const TOOLS: Tool[] = [
  {
    slug: 'heic-to-jpg',
    name: 'HEIC to JPG',
    short: 'Convert iPhone HEIC photos to JPG in your browser.',
    category: 'image',
    title: 'HEIC to JPG Converter — Convert iPhone Photos Privately',
    description:
      'Convert HEIC and HEIF photos to JPG in your browser. Batch convert iPhone images without uploading them to a server.',
    h1: 'HEIC to JPG Converter',
    intro:
      'iPhone photos often save as HEIC. Many websites, older Windows apps, and email clients still expect JPG. This converter turns HEIC or HEIF files into JPG on your device, including batches.',
    howTo: [
      'Choose one or more HEIC or HEIF files, or drag them onto the drop zone.',
      'Set JPEG quality. Higher quality keeps more detail and creates a larger file.',
      'Convert the files. Each photo is decoded locally, then offered as a JPG download.',
      'Download a single image, or download a ZIP when you convert more than one file.',
    ],
    details: [
      'HEIC is efficient, but support is uneven outside Apple devices. JPG remains the most widely accepted photo format for forms, websites, and sharing.',
      'Conversion happens in the browser with a local decoder. The original files are not uploaded to FreeToolsHub.',
      'If a photo looks rotated, the converter uses the image orientation so the JPG matches what you saw on the phone.',
    ],
    limits: [
      'Maximum 20 files per batch, and 25 MB per file.',
      'Very large photos can fail on phones with limited memory. Try fewer files at a time.',
      'Live Photos, bursts, and HEIC sequences convert the primary image only.',
    ],
    faq: [
      {
        q: 'Do my photos leave my device?',
        a: 'No. Decoding and JPEG encoding run in your browser. FreeToolsHub does not receive the image bytes.',
      },
      {
        q: 'Can I convert HEIC to PNG instead?',
        a: 'This page is built for JPG because that is the usual compatibility need. Use the image format converter if you already have a JPG, PNG, or WebP file.',
      },
      {
        q: 'Why did one file fail?',
        a: 'Some files use uncommon HEIC variants or are incomplete downloads. Try opening the photo on the original device and exporting it again.',
      },
    ],
    related: ['image-format-converter', 'image-compressor', 'exif-viewer'],
    keywords: ['heic to jpg', 'heif to jpeg', 'iphone photo converter'],
  },
  {
    slug: 'temperature-converter',
    name: 'Temperature Converter',
    short: 'Convert Celsius, Fahrenheit, Kelvin, and Rankine instantly.',
    category: 'converters',
    title: 'Temperature Converter — Celsius to Fahrenheit and More',
    description:
      'Convert Celsius to Fahrenheit, Fahrenheit to Celsius, Kelvin, and Rankine. Instant results with the formulas shown.',
    h1: 'Temperature Converter',
    intro:
      'Enter a temperature in any supported unit and see the equivalent values immediately. The page also shows the formula so you can check the result by hand.',
    howTo: [
      'Type a number in any unit field.',
      'The other units update as you type.',
      'Use the common examples if you want a quick reference such as freezing or boiling point.',
    ],
    details: [
      'Celsius and Fahrenheit are the units most people search for. Kelvin is used in science. Rankine is the Fahrenheit-based absolute scale.',
      'Conversion uses exact formulas: °F = °C × 9/5 + 32, K = °C + 273.15, and °R = (°C + 273.15) × 9/5.',
      'Results are rounded for readability, with extra precision available for scientific values.',
    ],
    limits: [
      'This tool converts units. It does not forecast weather or adjust for altitude.',
      'Values below absolute zero are rejected because they are not physically meaningful on these scales.',
    ],
    faq: [
      {
        q: 'What is 0°C in Fahrenheit?',
        a: '0°C is 32°F, the freezing point of water at standard pressure.',
      },
      {
        q: 'What is 100°C in Fahrenheit?',
        a: '100°C is 212°F, the boiling point of water at standard pressure.',
      },
      {
        q: 'Does the converter work offline after the page loads?',
        a: 'Yes. The math runs in your browser and does not need a network request.',
      },
    ],
    related: ['unix-timestamp', 'base64', 'csv-json'],
    keywords: ['celsius to fahrenheit', 'fahrenheit to celsius', 'temperature converter'],
  },
  {
    slug: 'yaml-json',
    name: 'YAML to JSON',
    short: 'Convert YAML to JSON and JSON to YAML locally.',
    category: 'developer',
    title: 'YAML to JSON Converter — Convert JSON to YAML Online',
    description:
      'Convert YAML to JSON or JSON to YAML in your browser. Useful for Docker, Kubernetes, CI files, and API payloads.',
    h1: 'YAML to JSON Converter',
    intro:
      'Paste YAML or JSON and convert it in either direction. The tool validates the input and reports the first syntax error it finds.',
    howTo: [
      'Paste YAML or JSON into the input panel, or open a file.',
      'Choose YAML to JSON or JSON to YAML.',
      'Convert, then copy or download the result.',
    ],
    details: [
      'YAML is common in configuration files. JSON is common in APIs. Converting between them helps when a tool accepts only one of the two formats.',
      'The converter uses a YAML 1.2 parser in the browser. Anchors and nested structures are preserved where JSON can represent them.',
      'JSON output is pretty-printed so you can inspect keys and arrays before using the result.',
    ],
    limits: [
      'JSON cannot represent every YAML feature, such as comments or some custom tags.',
      'Very large documents may slow the page. Keep files under 2 MB for comfortable editing.',
    ],
    faq: [
      {
        q: 'Are comments kept when converting YAML to JSON?',
        a: 'No. JSON has no comment syntax, so comments are dropped during conversion.',
      },
      {
        q: 'Can I convert a Kubernetes manifest?',
        a: 'Yes, if the file is valid YAML. Multi-document YAML is converted to a JSON array of documents.',
      },
    ],
    related: ['json-formatter', 'csv-json', 'xml-formatter'],
    keywords: ['yaml to json', 'json to yaml', 'yaml converter'],
  },
  {
    slug: 'csv-json',
    name: 'CSV to JSON',
    short: 'Convert CSV spreadsheets to JSON and JSON back to CSV.',
    category: 'developer',
    title: 'CSV to JSON Converter — Convert JSON to CSV Online',
    description:
      'Convert CSV to JSON or JSON to CSV in your browser. Handles headers, quoted fields, and common delimiters.',
    h1: 'CSV to JSON Converter',
    intro:
      'Turn a spreadsheet export into JSON for code, or turn a JSON array back into CSV for Excel and Google Sheets. Parsing stays on your device.',
    howTo: [
      'Paste CSV or JSON, or open a local file.',
      'Choose the conversion direction and delimiter if needed.',
      'Convert, then copy the result or download a file.',
    ],
    details: [
      'CSV to JSON uses the first row as keys by default and returns an array of objects.',
      'Quoted fields, commas inside values, and line breaks inside quotes are handled by the parser.',
      'JSON to CSV expects an array of objects or an array of arrays. Nested objects are flattened to JSON text in a cell.',
    ],
    limits: [
      'Maximum recommended input size is 5 MB.',
      'Inconsistent column counts are reported rather than silently shifted.',
    ],
    faq: [
      {
        q: 'Does the tool support semicolon-separated files?',
        a: 'Yes. Choose comma, semicolon, tab, or pipe as the delimiter.',
      },
      {
        q: 'Will Excel open the downloaded CSV?',
        a: 'Yes. The download is UTF-8 CSV. If Excel misreads special characters, import the file as UTF-8.',
      },
    ],
    related: ['json-formatter', 'yaml-json', 'json-diff'],
    keywords: ['csv to json', 'json to csv', 'csv converter'],
  },
  {
    slug: 'unix-timestamp',
    name: 'Unix Timestamp Converter',
    short: 'Convert Unix time to dates and dates back to timestamps.',
    category: 'converters',
    title: 'Unix Timestamp Converter — Epoch Time to Date',
    description:
      'Convert Unix timestamps in seconds or milliseconds to UTC, ISO 8601, and local time. Convert a date back to epoch time.',
    h1: 'Unix Timestamp Converter',
    intro:
      'Paste a Unix timestamp or pick a date. The converter detects seconds versus milliseconds and shows UTC, ISO 8601, and your local time.',
    howTo: [
      'Enter a timestamp, or use the current time button.',
      'Confirm whether the value is in seconds or milliseconds. Auto-detect handles most values.',
      'To go the other way, choose a local date and time and copy the epoch value.',
    ],
    details: [
      'Unix time counts seconds since 1 January 1970 UTC, excluding leap seconds.',
      'Values with 13 digits are usually milliseconds. Values with 10 digits are usually seconds.',
      'The live clock shows the current timestamp so you can copy it for logs or APIs.',
    ],
    limits: [
      'The tool uses the browser clock and time zone. Check the zone label before using a result in another system.',
      'Dates far outside the JavaScript Date range cannot be converted reliably.',
    ],
    faq: [
      {
        q: 'What is timestamp 0?',
        a: '0 is the Unix epoch: 1 January 1970 at 00:00:00 UTC.',
      },
      {
        q: 'Why does my timestamp look 1000 times too large?',
        a: 'It is probably in milliseconds. Switch the unit or leave auto-detect on.',
      },
    ],
    related: ['temperature-converter', 'uuid-generator', 'json-formatter'],
    keywords: ['unix timestamp converter', 'epoch converter', 'timestamp to date'],
  },
  {
    slug: 'base64',
    name: 'Base64 Encoder / Decoder',
    short: 'Encode or decode Base64 text and files locally.',
    category: 'developer',
    title: 'Base64 Encode and Decode — Text and File Converter',
    description:
      'Encode text or files to Base64 and decode Base64 back to text. Supports UTF-8 and URL-safe Base64 in your browser.',
    h1: 'Base64 Encoder and Decoder',
    intro:
      'Convert text or a small file to Base64, or decode a Base64 string back to readable text. Encoding runs locally, which matters when the input contains tokens or private notes.',
    howTo: [
      'Choose Encode or Decode.',
      'Paste text, or choose a file to encode.',
      'Optionally enable URL-safe Base64, then copy or download the result.',
    ],
    details: [
      'Base64 represents binary data as ASCII text. It is common in data URLs, email, and APIs.',
      'Text encoding uses UTF-8, so accented characters and emoji survive a round trip.',
      'URL-safe mode replaces + and / and can omit padding, which is useful in query strings and tokens.',
    ],
    limits: [
      'File encoding is limited to 5 MB because Base64 output is about one third larger than the original.',
      'Decoding expects valid Base64. Whitespace is ignored; other invalid characters produce an error.',
    ],
    faq: [
      {
        q: 'Is Base64 encryption?',
        a: 'No. Base64 is encoding. Anyone can decode it. Do not treat it as a way to hide secrets.',
      },
      {
        q: 'Can I decode a data URL?',
        a: 'Yes. If the input starts with data: and contains ;base64,, the tool decodes the payload.',
      },
    ],
    related: ['json-formatter', 'uuid-generator', 'csv-json'],
    keywords: ['base64 encode', 'base64 decode', 'base64 converter'],
  },
  {
    slug: 'json-diff',
    name: 'JSON Diff',
    short: 'Compare two JSON documents and list the differences.',
    category: 'developer',
    title: 'JSON Diff — Compare Two JSON Documents Online',
    description:
      'Compare two JSON objects or arrays and see added, removed, and changed paths. Runs locally in your browser.',
    h1: 'JSON Diff and Compare',
    intro:
      'Paste two JSON documents and compare their structure. The tool ignores key order in objects and reports differences by path.',
    howTo: [
      'Paste the original JSON on the left and the changed JSON on the right.',
      'Compare the documents.',
      'Review added, removed, and changed paths, then copy the report if needed.',
    ],
    details: [
      'Object key order does not count as a difference. Array order does, because array position is meaningful in JSON.',
      'Each difference shows the path, the previous value, and the next value.',
      'Invalid JSON is reported with a parse error before comparison starts.',
    ],
    limits: [
      'Very large documents can produce long reports. Compare smaller extracts when possible.',
      'The tool compares parsed values. It does not show whitespace or original key order.',
    ],
    faq: [
      {
        q: 'Does formatting affect the comparison?',
        a: 'No. Pretty-printed and minified JSON compare as equal if the parsed values match.',
      },
      {
        q: 'Are two objects with the same keys in a different order equal?',
        a: 'Yes. Object comparison is by key, not by key order.',
      },
    ],
    related: ['json-formatter', 'yaml-json', 'csv-json'],
    keywords: ['json diff', 'json compare', 'compare json'],
  },
  {
    slug: 'xml-formatter',
    name: 'XML Formatter',
    short: 'Pretty-print, minify, and validate XML.',
    category: 'developer',
    title: 'XML Formatter and Validator — Pretty Print XML Online',
    description:
      'Format, minify, and validate XML in your browser. See parse errors and copy clean indented markup.',
    h1: 'XML Formatter',
    intro:
      'Paste XML to validate it and produce indented markup. You can also minify XML when you need a compact payload.',
    howTo: [
      'Paste XML or open an XML file.',
      'Format to indent the document, or minify to remove unnecessary whitespace.',
      'Copy the result or download it as an .xml file.',
    ],
    details: [
      'The browser XML parser checks well-formedness. If a tag is missing or mismatched, the tool shows the parser error.',
      'Formatting preserves element order, attributes, text, comments, and CDATA sections.',
      'Minify removes indentation and line breaks between tags while keeping the document well-formed.',
    ],
    limits: [
      'This is an XML well-formedness checker, not a DTD or XSD validator.',
      'HTML is not always well-formed XML. Use this tool for XML documents, feeds, and sitemaps.',
    ],
    faq: [
      {
        q: 'Why does valid-looking XML fail?',
        a: 'Common causes are unescaped &, mismatched tags, or multiple root elements.',
      },
      {
        q: 'Does formatting change attribute order?',
        a: 'Attribute order is preserved as parsed by the browser.',
      },
    ],
    related: ['json-formatter', 'yaml-json', 'json-diff'],
    keywords: ['xml formatter', 'xml validator', 'pretty print xml'],
  },
  {
    slug: 'case-converter',
    name: 'Case Converter',
    short: 'Convert text to upper, lower, title, camel, snake, and more.',
    category: 'text',
    title: 'Case Converter — Title Case, camelCase, snake_case',
    description:
      'Convert text to uppercase, lowercase, title case, sentence case, camelCase, snake_case, and kebab-case in your browser.',
    h1: 'Text Case Converter',
    intro:
      'Paste text and convert it to the case you need for writing, headings, code identifiers, or URLs. Several formats are generated at once so you can copy the right one.',
    howTo: [
      'Paste or type text into the input box.',
      'Review the converted versions below.',
      'Copy any result with one click.',
    ],
    details: [
      'Title case capitalizes major words and keeps short joining words lowercase unless they start the text.',
      'camelCase, PascalCase, snake_case, and kebab-case are useful for code and file names.',
      'Sentence case lowercases the text, then capitalizes the first letter of each sentence.',
    ],
    limits: [
      'Title case follows a practical English word list. It is not a full style-guide engine for every language.',
      'The tool converts text you paste. It does not rewrite documents from uploaded Word files.',
    ],
    faq: [
      {
        q: 'Does title case change acronyms?',
        a: 'Short all-caps words such as USA are preserved when they appear as whole words.',
      },
      {
        q: 'Can I convert multiple lines at once?',
        a: 'Yes. Line breaks are kept in prose cases. Identifier cases treat the whole input as one phrase unless you convert line by line.',
      },
    ],
    related: ['word-counter', 'json-formatter', 'uuid-generator'],
    keywords: ['case converter', 'title case converter', 'camelcase converter'],
  },
  {
    slug: 'uuid-generator',
    name: 'UUID Generator',
    short: 'Generate UUID v4 and v7 identifiers in bulk.',
    category: 'developer',
    title: 'UUID Generator — Generate UUID v4 and v7 Online',
    description:
      'Generate random UUID v4 or time-ordered UUID v7 identifiers in your browser. Bulk generate, copy, and download.',
    h1: 'UUID Generator',
    intro:
      'Create universally unique identifiers for databases, tests, and APIs. Values are generated with the browser cryptographic random number generator.',
    howTo: [
      'Choose UUID version 4 or version 7.',
      'Set how many identifiers you need and whether they should be uppercase.',
      'Generate, then copy the list or download it as a text file.',
    ],
    details: [
      'UUID v4 is random. UUID v7 includes a timestamp, so newly generated values sort roughly by creation time.',
      'The generator uses crypto.getRandomValues, not Math.random.',
      'You can generate up to 1,000 identifiers at a time and copy them as a newline-separated list.',
    ],
    limits: [
      'UUIDs are identifiers, not secrets and not a substitute for access tokens.',
      'Version 7 timestamps come from the device clock.',
    ],
    faq: [
      {
        q: 'Are these UUIDs unique?',
        a: 'The chance of collision is extremely small for v4 and v7 when generated with a cryptographic random source. They are suitable for ordinary application identifiers.',
      },
      {
        q: 'Should I use v4 or v7?',
        a: 'Use v4 when you want random IDs. Use v7 when you want IDs that sort by time, which can help database indexes.',
      },
    ],
    related: ['password-generator', 'unix-timestamp', 'base64'],
    keywords: ['uuid generator', 'guid generator', 'uuid v4'],
  },
  {
    slug: 'word-counter',
    name: 'Word Counter',
    short: 'Count words, characters, sentences, and reading time.',
    category: 'text',
    title: 'Word Counter — Count Words, Characters, and Reading Time',
    description:
      'Count words, characters, sentences, paragraphs, and estimated reading time as you type. Free and private in your browser.',
    h1: 'Word and Character Counter',
    intro:
      'Paste or type text to see live counts for words, characters, sentences, and paragraphs. The tool also estimates reading time and shows counts without spaces.',
    howTo: [
      'Type or paste text into the editor.',
      'Watch the counts update as the text changes.',
      'Use the character counts when a form or platform has a limit.',
    ],
    details: [
      'Words are counted as sequences separated by whitespace. This matches the usual expectation for essays, articles, and captions.',
      'Character counts are shown with and without spaces, which matters for SMS, ads, and profile bios.',
      'Reading time assumes about 200 words per minute. Speaking time assumes about 130 words per minute.',
    ],
    limits: [
      'Word boundaries differ across languages. This counter is tuned for typical English whitespace-separated text.',
      'The text stays in the page while it is open. It is not saved to a FreeToolsHub server.',
    ],
    faq: [
      {
        q: 'Does punctuation count as a character?',
        a: 'Yes. Character counts include letters, numbers, spaces, and punctuation.',
      },
      {
        q: 'How is reading time estimated?',
        a: 'Word count is divided by 200 and rounded up to the nearest minute.',
      },
    ],
    related: ['case-converter', 'json-formatter', 'password-generator'],
    keywords: ['word counter', 'character counter', 'word count'],
  },
  {
    slug: 'json-formatter',
    name: 'JSON Formatter',
    short: 'Format, minify, and validate JSON with clear errors.',
    category: 'developer',
    title: 'JSON Formatter and Validator — Pretty Print JSON Online',
    description:
      'Format, validate, and minify JSON in your browser. See parse errors with line and column details, then copy or download the result.',
    h1: 'JSON Formatter and Validator',
    intro:
      'Paste JSON to validate it and produce readable indented output. You can also minify JSON for compact storage or transfer.',
    howTo: [
      'Paste JSON or open a .json file.',
      'Format to pretty-print, or minify to remove whitespace.',
      'If parsing fails, use the error line and column to find the problem.',
    ],
    details: [
      'Validation uses the browser JSON parser, so the result matches what JavaScript will accept as JSON.',
      'Formatting supports 2-space, 4-space, or tab indentation.',
      'A tree view is available after a successful parse so you can inspect nested objects and arrays.',
    ],
    limits: [
      'JSON does not allow comments, trailing commas, or single quotes.',
      'Very large files can freeze the tab. Keep documents under a few megabytes when possible.',
    ],
    faq: [
      {
        q: 'Why is my JSON invalid?',
        a: 'Common causes are trailing commas, missing quotes around keys, or a copied snippet that is JavaScript rather than JSON.',
      },
      {
        q: 'Does formatting change values?',
        a: 'No. Pretty-printing only changes whitespace. Numbers, strings, and structure stay the same.',
      },
    ],
    related: ['json-diff', 'yaml-json', 'xml-formatter'],
    keywords: ['json formatter', 'json validator', 'json beautifier'],
  },
  {
    slug: 'image-compressor',
    name: 'Image Compressor',
    short: 'Reduce JPG, PNG, and WebP file size in your browser.',
    category: 'image',
    title: 'Image Compressor — Compress JPG, PNG, and WebP Online',
    description:
      'Compress JPG, PNG, and WebP images in your browser. Adjust quality, compare file sizes, and download without uploading.',
    h1: 'Image Compressor',
    intro:
      'Reduce image file size for email, forms, and websites. Compression runs locally, so the original photo is not uploaded.',
    howTo: [
      'Choose a JPG, PNG, or WebP image.',
      'Set output format and quality. Lower quality creates a smaller file.',
      'Compress, compare the before and after sizes, then download the result.',
    ],
    details: [
      'JPEG and WebP use lossy quality settings. PNG is re-encoded and can also be converted to JPEG or WebP for a smaller file.',
      'You can cap the longest side so a huge camera photo is resized while it is compressed.',
      'The preview shows the compressed image so you can check quality before downloading.',
    ],
    limits: [
      'Maximum file size is 25 MB. Images larger than 40 megapixels are rejected to protect browser memory.',
      'PNG compression in the browser is limited compared with specialist desktop tools. Convert to WebP or JPEG when a smaller file matters more than lossless pixels.',
    ],
    faq: [
      {
        q: 'Will compression always make the file smaller?',
        a: 'Usually yes for photos. A small, already optimized image may not shrink further, and the tool will say so.',
      },
      {
        q: 'Are photos uploaded?',
        a: 'No. The image is read and rewritten in your browser.',
      },
    ],
    related: ['image-resizer', 'image-format-converter', 'heic-to-jpg'],
    keywords: ['compress image', 'image compressor', 'reduce image size'],
  },
  {
    slug: 'image-resizer',
    name: 'Image Resizer',
    short: 'Resize images by pixels or percentage, with aspect lock.',
    category: 'image',
    title: 'Image Resizer — Resize JPG, PNG, and WebP Online',
    description:
      'Resize images by width, height, or percentage in your browser. Lock aspect ratio and download JPG, PNG, or WebP.',
    h1: 'Image Resizer',
    intro:
      'Change image dimensions for profiles, forms, and websites. Resizing happens locally, with optional aspect-ratio lock and common size presets.',
    howTo: [
      'Choose an image file.',
      'Enter a width, height, or percentage. Keep aspect ratio locked unless you need a custom crop-like stretch.',
      'Resize and download the new image.',
    ],
    details: [
      'The tool redraws the image onto a canvas at the target size, which is the standard browser method for resizing.',
      'Presets cover common widths such as 800, 1200, and 1920 pixels.',
      'You can keep the original format or export as JPG, PNG, or WebP.',
    ],
    limits: [
      'Maximum file size is 25 MB, and maximum output edge is 8000 pixels.',
      'Resizing does not crop. If you need a different composition, crop the image first in another editor.',
    ],
    faq: [
      {
        q: 'Will resizing reduce file size?',
        a: 'Usually yes, because fewer pixels are stored. File size also depends on format and quality.',
      },
      {
        q: 'Can I enlarge an image?',
        a: 'Yes, but enlarging cannot add real detail. The result may look soft.',
      },
    ],
    related: ['image-compressor', 'image-format-converter', 'exif-viewer'],
    keywords: ['resize image', 'image resizer', 'change image size'],
  },
  {
    slug: 'image-format-converter',
    name: 'Image Format Converter',
    short: 'Convert images between JPG, PNG, and WebP.',
    category: 'image',
    title: 'Image Converter — JPG, PNG, and WebP Converter',
    description:
      'Convert images between JPG, PNG, and WebP in your browser. Batch convert and download without uploading files.',
    h1: 'Image Format Converter',
    intro:
      'Convert JPG, PNG, and WebP files to the format you need. This is useful when a website accepts only JPG, or when you want WebP for a smaller download.',
    howTo: [
      'Choose one or more JPG, PNG, or WebP files.',
      'Select the output format and quality where it applies.',
      'Convert, then download a single file or a ZIP of the batch.',
    ],
    details: [
      'JPG is widely compatible. PNG supports transparency. WebP often produces smaller files for the web.',
      'When converting a transparent PNG to JPG, transparent areas are filled with white because JPG has no alpha channel.',
      'Conversion uses the browser canvas encoder, so results stay on your device.',
    ],
    limits: [
      'Maximum 20 files per batch, 25 MB per file.',
      'HEIC files should be converted with the HEIC to JPG tool first.',
      'Animated GIF and SVG are not supported on this page.',
    ],
    faq: [
      {
        q: 'Will converting PNG to JPG lose transparency?',
        a: 'Yes. JPG cannot store transparency, so transparent pixels become a solid background.',
      },
      {
        q: 'Is WebP supported in every browser?',
        a: 'Current Chrome, Edge, Firefox, and Safari can display WebP. Some older apps still prefer JPG or PNG.',
      },
    ],
    related: ['heic-to-jpg', 'image-compressor', 'image-resizer'],
    keywords: ['png to jpg', 'webp to jpg', 'jpg to png', 'image converter'],
  },
  {
    slug: 'merge-pdf',
    name: 'Merge PDF',
    short: 'Combine multiple PDF files into one document.',
    category: 'pdf',
    title: 'Merge PDF — Combine PDF Files in Your Browser',
    description:
      'Merge PDF files locally in your browser. Reorder documents, combine them, and download one PDF without uploading.',
    h1: 'Merge PDF',
    intro:
      'Combine several PDF files into one document. Files are read in your browser, so contracts, IDs, and statements are not uploaded to FreeToolsHub.',
    howTo: [
      'Choose two or more PDF files.',
      'Reorder the list so the pages appear in the sequence you want.',
      'Merge and download the combined PDF.',
    ],
    details: [
      'Each source file is appended in list order. Page sizes and orientation from the original files are kept.',
      'Reordering happens before the merge, which is useful when scans were saved as separate files.',
      'The output is a new PDF. Original files on your device are not modified.',
    ],
    limits: [
      'Maximum 20 files, 25 MB per file.',
      'Password-protected PDFs must be unlocked before they can be merged.',
      'Very large scans can fail on low-memory devices. Merge fewer files at a time.',
    ],
    faq: [
      {
        q: 'Are my PDFs uploaded?',
        a: 'No. Merging uses a local PDF library in the browser.',
      },
      {
        q: 'Can I merge a PDF with images?',
        a: 'This tool merges PDF files. Convert images to PDF in another step if needed, then merge the PDFs.',
      },
    ],
    related: ['split-pdf', 'image-format-converter', 'exif-viewer'],
    keywords: ['merge pdf', 'combine pdf', 'pdf merger'],
  },
  {
    slug: 'split-pdf',
    name: 'Split PDF',
    short: 'Extract page ranges or split a PDF into separate pages.',
    category: 'pdf',
    title: 'Split PDF — Extract Pages from a PDF Online',
    description:
      'Split a PDF or extract page ranges in your browser. Download selected pages without uploading the file.',
    h1: 'Split PDF',
    intro:
      'Extract pages from a PDF or split every page into its own file. Processing stays on your device.',
    howTo: [
      'Choose a PDF file and wait for the page count.',
      'Enter a range such as 1-3,5,8-10, or choose to split every page.',
      'Download the extracted PDF, or download a ZIP when each page is saved separately.',
    ],
    details: [
      'Page numbers start at 1 and follow the order in the file.',
      'A range extract produces one PDF containing the selected pages in the order you listed them.',
      'Splitting every page is useful when a scanner saved a stack of documents as one file.',
    ],
    limits: [
      'Maximum file size is 25 MB.',
      'Password-protected PDFs cannot be split until the password is removed.',
      'Bookmarks and some form fields may not carry over exactly.',
    ],
    faq: [
      {
        q: 'How do I extract a single page?',
        a: 'Enter that page number, for example 4, then extract.',
      },
      {
        q: 'Can I extract pages in a custom order?',
        a: 'Yes. A range such as 5,1-2 produces page 5 first, then pages 1 and 2.',
      },
    ],
    related: ['merge-pdf', 'word-counter', 'image-compressor'],
    keywords: ['split pdf', 'extract pdf pages', 'pdf splitter'],
  },
  {
    slug: 'password-generator',
    name: 'Password Generator',
    short: 'Create strong passwords and passphrases locally.',
    category: 'security',
    title: 'Password Generator — Strong Random Passwords and Passphrases',
    description:
      'Generate strong passwords and passphrases in your browser. Choose length, character sets, and copy a password that never leaves your device.',
    h1: 'Password Generator',
    intro:
      'Create a random password or a readable passphrase. Generation uses the Web Crypto API in your browser. The result is not sent to FreeToolsHub.',
    howTo: [
      'Choose password or passphrase mode.',
      'Set length and character options, or the number of words in a passphrase.',
      'Generate, check the strength estimate, and copy the result.',
    ],
    details: [
      'Random passwords are built with crypto.getRandomValues and rejection sampling so character choice is unbiased.',
      'Passphrases join random words with a separator. They are easier to type and can still be strong when they are long enough.',
      'Ambiguous characters such as l, I, 1, O, and 0 can be excluded when you need to read a password aloud or type it on a TV.',
    ],
    limits: [
      'A generated password is only as safe as the place you store it. Use a password manager rather than a notes app.',
      'This tool does not check whether a password has appeared in a breach database, because that would require sending the password or a hash to a server.',
    ],
    faq: [
      {
        q: 'Are generated passwords stored?',
        a: 'No. They exist only in the page until you copy them or leave.',
      },
      {
        q: 'What length should I use?',
        a: 'For a random password with mixed character types, 16 or more characters is a practical default. For a passphrase, use at least five words.',
      },
    ],
    related: ['uuid-generator', 'base64', 'word-counter'],
    keywords: ['password generator', 'strong password generator', 'passphrase generator'],
  },
  {
    slug: 'color-converter',
    name: 'Color Converter',
    short: 'Convert HEX, RGB, and HSL and check contrast.',
    category: 'design',
    title: 'Color Converter and Contrast Checker — HEX, RGB, HSL',
    description:
      'Convert colors between HEX, RGB, and HSL. Check WCAG contrast ratios for text and background pairs in your browser.',
    h1: 'Color Converter and Contrast Checker',
    intro:
      'Convert a color between HEX, RGB, and HSL, then check whether a text and background pair meets WCAG contrast guidelines.',
    howTo: [
      'Enter a HEX, RGB, or HSL color, or use the color picker.',
      'Copy the converted values for CSS or design tools.',
      'Choose text and background colors to see the contrast ratio and WCAG result.',
    ],
    details: [
      'HEX, RGB, and HSL describe the same color in different notations used by CSS and design software.',
      'Contrast ratio follows the WCAG relative luminance formula. AA for normal text needs at least 4.5:1. AAA needs 7:1.',
      'Large text can pass AA at 3:1. The checker reports both normal and large-text results.',
    ],
    limits: [
      'Contrast is calculated for opaque colors. Transparency and background images are not simulated.',
      'A passing ratio does not guarantee readability for every font size or weight, but it is the standard baseline.',
    ],
    faq: [
      {
        q: 'What contrast do I need for body text?',
        a: 'WCAG AA requires at least 4.5:1 for normal text. AAA requires 7:1.',
      },
      {
        q: 'Can I paste rgb(15, 110, 107)?',
        a: 'Yes. The converter accepts HEX, rgb(), and hsl() forms, with or without the function wrapper.',
      },
    ],
    related: ['image-compressor', 'case-converter', 'word-counter'],
    keywords: ['color converter', 'hex to rgb', 'contrast checker'],
  },
  {
    slug: 'exif-viewer',
    name: 'EXIF Viewer',
    short: 'Inspect photo metadata and download a stripped copy.',
    category: 'image',
    title: 'EXIF Viewer and Stripper — Remove Photo Metadata',
    description:
      'View EXIF metadata such as camera, date, and GPS, then download a copy of the image with metadata removed. Files stay in your browser.',
    h1: 'EXIF Viewer and Stripper',
    intro:
      'Photos can contain camera settings, timestamps, and sometimes GPS location. Inspect that metadata, then download a copy with EXIF removed before you share the image.',
    howTo: [
      'Choose a JPG, PNG, WebP, or HEIC photo.',
      'Review the metadata table. GPS fields are highlighted when present.',
      'Download a stripped copy if you want to share the image without the original metadata.',
    ],
    details: [
      'EXIF is useful for photographers and also a privacy risk when a photo reveals where it was taken.',
      'The viewer reads metadata locally. Stripping redraws the image so the downloaded copy does not carry the original EXIF block.',
      'Orientation is applied while stripping so the photo still displays upright.',
    ],
    limits: [
      'Maximum file size is 25 MB.',
      'Some metadata lives outside EXIF, such as XMP or PNG text chunks. Canvas re-encoding removes the usual camera and GPS fields; it is not a forensic sanitizer.',
      'HEIC viewing may require the same local decoder used by the HEIC converter.',
    ],
    faq: [
      {
        q: 'Does stripping change the photo appearance?',
        a: 'The image is re-encoded, so there can be a small quality change on JPEG. Orientation is preserved.',
      },
      {
        q: 'Is GPS always present?',
        a: 'No. Location is stored only if the camera or phone had permission to save it.',
      },
    ],
    related: ['heic-to-jpg', 'image-compressor', 'image-resizer'],
    keywords: ['exif viewer', 'remove exif', 'strip metadata'],
  },
];

export function getTool(slug: string): Tool | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}

export function toolsByCategory(category: CategoryId): Tool[] {
  return TOOLS.filter((tool) => tool.category === category);
}

export function searchTools(query: string): Tool[] {
  const q = query.trim().toLowerCase();
  if (!q) return TOOLS;
  return TOOLS.filter((tool) => {
    const haystack = [
      tool.name,
      tool.short,
      tool.slug,
      tool.category,
      ...tool.keywords,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}
