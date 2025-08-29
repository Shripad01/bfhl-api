// Serverless function for Vercel: POST /bfhl
// Env vars to set in Vercel: FULL_NAME, DOB_DDMMYYYY, EMAIL, ROLL_NUMBER

function isIntegerString(s) {
  return typeof s === 'string' && /^-?\d+$/.test(s.trim());
}

function isAlphabeticString(s) {
  return typeof s === 'string' && /^[A-Za-z]+$/.test(s.trim());
}

function extractLetters(s) {
  if (typeof s !== 'string') s = String(s ?? '');
  const m = s.match(/[A-Za-z]/g);
  return m ? m : [];
}

function alternatingCapsReverse(lettersArray) {
  const reversed = [...lettersArray].reverse();
  return reversed
    .map((ch, i) => (i % 2 === 0 ? ch.toUpperCase() : ch.toLowerCase()))
    .join('');
}

export default function handler(req, res) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res
        .status(405)
        .json({ is_success: false, message: 'Method Not Allowed. Use POST.' });
    }

    // user profile (configure via env; fallbacks provided)
    const fullName =
      (process.env.FULL_NAME || 'john doe').toLowerCase().replace(/\s+/g, '_');
    const dob = process.env.DOB_DDMMYYYY || '17091999';
    const email = process.env.EMAIL || 'john@xyz.com';
    const rollNumber = process.env.ROLL_NUMBER || 'ABCD123';

    // Parse body
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const data = body?.data;

    if (!Array.isArray(data)) {
      return res.status(400).json({
        is_success: false,
        user_id: `${fullName}_${dob}`,
        email,
        roll_number: rollNumber,
        message: 'Invalid payload: "data" must be an array.',
      });
    }

    const even_numbers = [];
    const odd_numbers = [];
    const alphabets = [];
    const special_characters = [];
    let sumNumbers = 0;

    const lettersForConcat = [];

    for (let item of data) {
      // Keep original string form for output; coerce non-strings to string
      const token = typeof item === 'string' ? item : String(item ?? '');

      // collect every alphabetic char for concat_string (from ANY token)
      lettersForConcat.push(...extractLetters(token));

      if (isIntegerString(token)) {
        const n = parseInt(token, 10);
        if (Math.abs(n) % 2 === 0) {
          even_numbers.push(token);
        } else {
          odd_numbers.push(token);
        }
        sumNumbers += n;
      } else if (isAlphabeticString(token)) {
        alphabets.push(token.toUpperCase());
      } else {
        special_characters.push(token);
      }
    }

    const concat_string = alternatingCapsReverse(lettersForConcat);
    const response = {
      is_success: true,
      user_id: `${fullName}_${dob}`,
      email,
      roll_number: rollNumber,
      odd_numbers,
      even_numbers,
      alphabets,
      special_characters,
      sum: String(sumNumbers),
      concat_string,
    };

    return res.status(200).json(response);
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      is_success: false,
      message: 'Internal Server Error',
    });
  }
}
