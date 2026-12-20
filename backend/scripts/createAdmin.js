// Create an admin, or reset an existing admin's password.
//
//   node scripts/createAdmin.js admin@example.com
//
// The password is read from the ADMIN_PASSWORD environment variable, or asked
// for interactively, so it never ends up in shell history.
const readline = require("readline");
const bcrypt = require("bcryptjs");
const { Admin } = require("../models/adminModel");

const MIN_PASSWORD_LENGTH = 8;

const askHidden = (question) =>
  new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    rl._writeToOutput = (text) => {
      if (text.startsWith(question)) rl.output.write(text);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
  });

const main = async () => {
  const email = String(process.argv[2] || "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    throw new Error("Usage: node scripts/createAdmin.js <email>");
  }

  const password = process.env.ADMIN_PASSWORD || (await askHidden("Password: "));
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await Admin.findOne({ email });

  if (existing) {
    existing.passwordHash = passwordHash;
    await existing.save();
    console.log(`Password reset for ${email}`);
  } else {
    await Admin.create({ email, passwordHash });
    console.log(`Admin created: ${email}`);
  }
};

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
