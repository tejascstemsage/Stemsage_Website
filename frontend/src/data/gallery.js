import { photo as photoSizes } from "../utils/photo";

/* Photos from real STEMSAGE sessions, newest first. Names and months come from
   the event folders in the STEMSAGE Drive. ratio = width / height. The files are
   in public/images/gallery, with a smaller "-900" copy of each.
   Edited in the admin panel; this copy shows only until that has loaded once. */
const photo = (name, ratio, caption) => ({ src: `/images/gallery/${name}.webp`, small: `/images/gallery/${name}-900.webp`, ratio, caption });

export const ALBUMS = [
    {
        title: "Atal Tinkering Lab Orientation", place: "R. C. Patel Secondary School, Shirpur", date: "August 2026",
        photos: [
            photo("orientation-stage", 1.778, "Teachers and the STEMSAGE team with the students"),
            photo("orientation-talk", 1.778, "A trainer explains what a GPS module does"),
            photo("orientation-lab", 1.778, "The opening of the session in the lab"),
        ],
    },
    {
        title: "Robotics and AI Summer Camp", place: "R. C. Patel Secondary School, Khambale", date: "April 2026",
        text: "The camp was in the Punya Nagari newspaper on 22 April 2026.",
        photos: [
            photo("khambale-wiring", 1.333, "Students connect a servo motor to an Arduino board"),
            photo("khambale-voting", 1.703, "A student shows the voting machine she made"),
            photo("khambale-girls", 1.333, "Checking the wires together"),
            photo("khambale-class", 1.333, "Learning to write code in the computer lab"),
            photo("khambale-sensor", 2.241, "A sensor circuit starts to work"),
        ],
    },
    {
        title: "Arduino Master Class", place: "M. R. Patel English Medium School", date: "April and May 2026",
        photos: [
            photo("arduino-showcase", 1.329, "Students with the projects they made"),
            photo("arduino-circuit", 1.778, "Building the first circuits"),
            photo("arduino-lab", 1.333, "Students at the front of the class with the trainer"),
            photo("arduino-model", 0.75, "Putting a working model together"),
            photo("arduino-team", 1.329, "The STEMSAGE team at the project day"),
        ],
    },
    {
        title: "Coding and Circuits Summer Camp", place: "H. R. Patel Girls School, Shirpur", date: "April 2026",
        photos: [
            photo("hrp-lesson", 1.778, "A lesson in block coding"),
            photo("hrp-blocks", 0.75, "Placing the first block of a program"),
            photo("hrp-listening", 1.778, "Students follow the lesson in their tinkering lab"),
        ],
    },
    {
        title: "Arduino and Robotics Summer Camp", place: "Mukeshbhai R. Patel Military School, Shirpur", date: "April 2023",
        photos: [
            photo("mrp-circuit", 1.338, "Four students, one circuit"),
            photo("mrp-remote", 1.071, "Driving a robot with a wired remote"),
            photo("mrp-class", 1.333, "A full class at the camp"),
            photo("mrp-code", 0.682, "Showing text on a small display"),
        ],
    },
    {
        title: "Introduction to Robotics", place: "R. C. Patel Secondary School, Shirpur", date: "February 2022",
        photos: [
            photo("rcp-session", 1.333, "Our trainers with the students"),
            photo("rcp-car", 0.903, "A robot car with its motors and wires"),
            photo("rcp-floor", 1.331, "Questions and answers on the lab floor"),
        ],
    },
    {
        title: "One Day Robotics Workshop", place: "Mukeshbhai R. Patel Military School, Shirpur", date: "December 2021",
        photos: [
            photo("atl-kit", 1.333, "Two students build a car from a kit"),
            photo("atl-class", 1.802, "Learning to read the colours on a resistor"),
        ],
    },
];

const key = (t) => (t ?? "").trim().toLowerCase();
export const yearOf = (album) => /\b(20\d\d)\b/.exec(album.date ?? "")?.[1] ?? "";
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const when = (album) => {
    const month = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/.exec(key(album.date))?.[1];
    return Number(yearOf(album)) * 12 + MONTHS.indexOf(month);
};
const RATIOS = Object.fromEntries(ALBUMS.flatMap((a) => a.photos.map((p) => [p.src, p.ratio])));

/* Photos from the admin panel, put together by event and date, newest event first.
   A new photo joins the end of its event. */
export function toAlbums(rows) {
    const albums = [];
    for (const row of rows) {
        if (!row.image) continue;
        const { src, small } = photoSizes(row.image);
        const item = { src, small, ratio: RATIOS[src] ?? 0, caption: row.title };
        const title = row.event?.trim() || "More Photos";
        let album = albums.find((a) => key(a.title) === key(title) && key(a.date) === key(row.date));
        if (!album) albums.push(album = { title, date: row.date, photos: [] });
        album.place ||= row.place;
        album.text ||= row.note;
        album.photos.push(item);
    }
    return albums.sort((a, b) => when(b) - when(a));
}

/* Splits photos into rows of about the same height, keeping their order. */
export function toRows(photos, target) {
    const r = photos.map((p) => p.ratio || 4 / 3);
    const total = r.reduce((a, b) => a + b, 0);
    const n = Math.min(photos.length, Math.max(1, Math.round(total / target)));

    // table[i]: lowest cost and row starts for the first i photos
    let table = [[0, []], ...photos.map(() => null)];
    for (let row = 1; row <= n; row++) {
        const next = photos.map(() => null).concat(null);
        for (let end = row; end <= photos.length; end++) {
            let sum = 0;
            for (let start = end - 1; start >= row - 1; start--) {
                sum += r[start];
                if (!table[start]) continue;
                const cost = table[start][0] + (sum - total / n) ** 2;
                if (!next[end] || cost < next[end][0]) next[end] = [cost, [...table[start][1], start]];
            }
        }
        table = next;
    }
    const cuts = table[photos.length][1];
    return cuts.map((start, i) => photos.slice(start, cuts[i + 1]));
}
