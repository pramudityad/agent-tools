# Feedback standard — what goes in the Tugas ledger's feedback column

Distilled from `GarethManning/education-agent-skills` (`feedback-quality-analyser`;
Hattie & Timperley 2007, Shute 2008, Kluger & DeNisi 1996, Butler 1988), tuned for the
`rise-ops tugas grade` ledger (`nim,nama,user_data_id,score,feedback,posted`) and the
Cakrawala voice. The score is the record; the feedback cell is the part that teaches.
One to three sentences — the ledger is read at a glance.

## 1. Levels — task, process, self-regulation, self (Hattie & Timperley 2007)

- **Task**: what is right or wrong in this submission. Necessary, not sufficient.
- **Process**: the strategy behind the work — where the transfer to next week lives.
  "Anda menghitung ulang semua baris; satu pass validasi rentang lebih cepat dan tetap
  menangkap baris 7."
- **Self-regulation**: prompts the team to check their own work. "Baris mana yang tidak
  Anda ukur sendiri?"
- **Self**: comments on the person, not the work — *"kerja bagus, tim!"*, *"semangat ya"*.
  Zero learning signal. Cut it, including as kindness; adults straight from work read it
  as filler.

Draft at process or self-regulation level, with task level only as the opening fact.

## 2. Feed up, feed back, feed forward

- **Feed up** — name the row: which rubric line or DoD line this is about.
- **Feed back** — quote their actual submission, not a category: "Di tahap 2 Anda menulis
  X tanpa angka", never "analisis Anda kurang mendalam".
- **Feed forward** — one specific next action the team can do without asking anything:
  "tambahkan hasil `COUNT DISTINCT` dari tahap 1 sebagai angkanya".

Banned: *tambahkan detail, perdalam analisis, lebih teliti* — each names a gap without a
next action. The reader must know exactly what to type next.

## 3. Actionable, or pointing where it was taught

If the next step needs a skill the sesi taught, name the Contoh or slide that taught it.
If it needs a skill nothing taught, that is a defect in the Tugas, not the feedback — log
it the way Part 2 logs a brief defect; do not push it into the cell.

## 4. The score sits next to the comment (Butler 1988)

RISE shows both, and the grade will eat the comment's attention. Do not open by echoing
the score ("8/10, bagus") — open with the specific observation and let the score stay a
number. The comment must stand alone as information.

## 5. Voice

`Anda`, official register, no invented numbers, nothing self-level. Quote the submission
only in words that survive sanitisation if re-shared.

## Example

Before: *"Kerja bagus tim! Analisisnya perlu lebih dalam. 8/10."*

After: *"Baris 1–5: tiap klaim sudah diikuti angka hasil ukur Anda sendiri; klaim baris
6–8 masih tanpa angka. Tambahkan hasil `COUNT DISTINCT` dari tahap 1 sebagai angkanya,
seperti Contoh di slide 14."*
