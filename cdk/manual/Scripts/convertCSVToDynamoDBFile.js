import { join, dirname } from "path";
import { readFile, writeFile } from "fs";
import { fileURLToPath } from "url";

// Convert import.meta.url (a file:// URL) into a file path
const __filename = fileURLToPath(import.meta.url);
// Derive the directory name from that file path
const __dirname = dirname(__filename);


const getFileToConvert = (folderOfData, fileName) => {
    let libDirectory = join(__dirname, "..");
    let rawMetadataFolder = join(libDirectory, folderOfData);
    return join(rawMetadataFolder, fileName);
};

const normalizeValue = (value) => {
    const trimmed = value.trim().toLowerCase();

    if (trimmed === "yes") return { BOOL: true };
    if (trimmed === "no") return { BOOL: false };
    if (trimmed === "") return { NULL: true };

    if (trimmed === "closed") return { S: "14:00-22:00" };
    if (trimmed === "24/7" || trimmed === "24/7 access") return { S: "00:00-23:59" };
    if (trimmed === "open now") return { S: "10:00-20:00" };

    if (trimmed.startsWith("opens at")) {
        const time = trimmed.replace("opens at", "").trim();
        return { S: `${time}-23:59` };
    }

    if (trimmed.match(/mon.*sat.*\d{2}:\d{2}-\d{2}:\d{2}/)) {
        const timeSpan = trimmed.match(/\d{2}:\d{2}-\d{2}:\d{2}/);
        return { S: timeSpan ? timeSpan[0] : value };
    }

    // Try converting to number
    if (!isNaN(value) && value.trim() !== '') return { N: value };

    // Default fallback: treat as string
    return { S: value };
};

const transformCSVContentToDynamoJSON = (csvString, separator) => {
    const lines = csvString.trim().split("\n");
    const headers = lines[0].split(separator);
    const rows = lines.slice(1);

    return rows.map(line => {
        const values = line.split(separator);
        const item = {};
        headers.forEach((header, index) => {
            item[header.trim()] = normalizeValue(values[index] || "");
        });
        return item;
    });
};

const updateFile = (file, separator, outputFileName) => {
    readFile(file, "utf8", (err, data) => {
        if (err) return console.error("Error reading file: ", err);

        const items = transformCSVContentToDynamoJSON(data, separator);
        writeFile(outputFileName, JSON.stringify(items, null, 2), (err) => {
            if (err) return console.error("Error writing JSON: ", err);
            console.log("Transformed data saved to:", outputFileName);
        });
    });
};

// to use the script(s) make sure to add "type" :"module" to the package.json file

const convertFileToValidCSV = () => {
    const folderOfData = "rawData";
    // const fileName = "dummy_BESTESLEBEN.csv";
    // const fileName = "horse_riding_experiences_en.csv";
    const semicolon = ';';

    const fileToConvert = getFileToConvert(folderOfData, fileName);
    updateFile(fileToConvert, semicolon, "dynamo_ready_data.json");

};

convertFileToValidCSV();
