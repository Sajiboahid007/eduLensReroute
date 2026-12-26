import { STUDENT } from '../data/student';
import { topicLabel } from '../lib/updatePlan';
import type { StudentProfile } from '../types';
import { Card } from './Card';

interface ProfileCardProps {
  profile: StudentProfile;
}

export function ProfileCard({ profile }: ProfileCardProps) {
  const hoursChanged = profile.weeklyHours !== STUDENT.weeklyHours;

  return (
    <Card id="profile" title={profile.name} aside={<span className="text-sm text-slate-500">{profile.grade} · {profile.school}</span>}>
      <dl className="space-y-3 text-sm">
        <div>
          <dt className="font-medium text-slate-500">Goal</dt>
          <dd className="text-slate-900">{profile.goal}</dd>
        </div>

        <div>
          <dt className="font-medium text-slate-500">Skills</dt>
          <dd>
            <ul className="mt-1 flex flex-wrap gap-1.5">
              {profile.skills.map((skill) => (
                <li key={skill.name} className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">
                  {skill.name} <span className="text-slate-500">· {skill.level}</span>
                </li>
              ))}
            </ul>
          </dd>
        </div>

        <div>
          <dt className="font-medium text-slate-500">Interests</dt>
          <dd>
            <ul className="mt-1 flex flex-wrap gap-1.5">
              {profile.interests.map((topic) => {
                const isNew = !STUDENT.interests.includes(topic);
                return (
                  <li
                    key={topic}
                    className={
                      isNew
                        ? 'rounded-full bg-emerald-100 px-2.5 py-0.5 font-medium text-emerald-800'
                        : 'rounded-full bg-indigo-50 px-2.5 py-0.5 text-indigo-800'
                    }
                  >
                    {topicLabel(topic)}
                    {isNew && ' · new'}
                  </li>
                );
              })}
            </ul>
          </dd>
        </div>

        <div>
          <dt className="font-medium text-slate-500">Study time</dt>
          <dd className="text-slate-900">
            {profile.weeklyHours} hours a week
            {hoursChanged && <span className="text-slate-500"> (was {STUDENT.weeklyHours})</span>}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
