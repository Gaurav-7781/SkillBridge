const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Skill = require('../models/Skill');
const { RoleSkill } = require('../models/RoleSkill');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const ROLE_BENCHMARKS = [
  {
    role: 'Frontend Developer',
    skills: [
      { skillName: 'React', targetScore: 80, importance: 'high' },
      { skillName: 'JavaScript', targetScore: 85, importance: 'high' },
      { skillName: 'DSA', targetScore: 65, importance: 'medium' },
      { skillName: 'DBMS', targetScore: 55, importance: 'low' },
    ],
  },
  {
    role: 'Backend Developer',
    skills: [
      { skillName: 'DBMS', targetScore: 85, importance: 'high' },
      { skillName: 'JavaScript', targetScore: 80, importance: 'high' },
      { skillName: 'DSA', targetScore: 75, importance: 'medium' },
      { skillName: 'React', targetScore: 50, importance: 'low' },
    ],
  },
  {
    role: 'Full Stack Developer',
    skills: [
      { skillName: 'JavaScript', targetScore: 80, importance: 'high' },
      { skillName: 'React', targetScore: 75, importance: 'high' },
      { skillName: 'DBMS', targetScore: 75, importance: 'high' },
      { skillName: 'DSA', targetScore: 70, importance: 'medium' },
    ],
  },
];

async function seedRoleSkills() {
  if (!process.env.MONGO_URI) {
    console.error('[Seed Roles] MONGO_URI is missing in server/.env');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  console.log('[Seed Roles] Connected to MongoDB.');

  // Load existing skills without creating duplicates
  const existingSkills = await Skill.find();
  const skillByName = new Map(existingSkills.map((s) => [s.name, s]));

  for (const roleConfig of ROLE_BENCHMARKS) {
    for (const item of roleConfig.skills) {
      const skillDoc = skillByName.get(item.skillName);
      if (!skillDoc) {
        throw new Error(
          `Skill "${item.skillName}" not found in MongoDB. Run "npm run seed" first.`
        );
      }

      await RoleSkill.findOneAndUpdate(
        { role: roleConfig.role, skill: skillDoc._id },
        {
          $set: {
            targetScore: item.targetScore,
            importance: item.importance,
          },
        },
        { upsert: true, returnDocument: 'after', runValidators: true }
      );
    }

    console.log(
      `[Seed Roles] ${roleConfig.role}: ${roleConfig.skills.length} benchmarks configured.`
    );
  }

  await mongoose.disconnect();
  console.log('[Seed Roles] Completed successfully.');
}

seedRoleSkills().catch((err) => {
  console.error('[Seed Roles] Error:', err.message);
  process.exit(1);
});
