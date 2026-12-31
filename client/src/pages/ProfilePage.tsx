import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, UserCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../lib/api';
import { EmptyState } from '../components/common/States';
import { parseCsvTags } from '../lib/utils';
import { INDIAN_STATES, QUALIFICATIONS } from '../types';

export function ProfilePage() {
  const { user, studentProfile, businessProfile, refreshUser } = useAuth();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  // Common
  const [fullName, setFullName] = useState('');

  // Student fields
  const [headline, setHeadline] = useState('');
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('');
  const [branch, setBranch] = useState('');
  const [gradYear, setGradYear] = useState('');
  const [bio, setBio] = useState('');
  const [skillsRaw, setSkillsRaw] = useState('');
  const [interestsRaw, setInterestsRaw] = useState('');
  const [age, setAge] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [district, setDistrict] = useState('');
  const [qualification, setQualification] = useState('');
  const [employmentStatus, setEmploymentStatus] = useState('student');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');

  // Business fields
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('Startup');
  const [industry, setIndustry] = useState('');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('');
  const [website, setWebsite] = useState('');

  useEffect(() => {
    if (user) setFullName(user.fullName);
    if (studentProfile) {
      setHeadline(studentProfile.headline || '');
      setCollege(studentProfile.college || '');
      setDegree(studentProfile.degree || '');
      setBranch(studentProfile.branch || '');
      setGradYear(studentProfile.graduationYear ? String(studentProfile.graduationYear) : '');
      setBio(studentProfile.bio || '');
      setSkillsRaw((studentProfile.skills || []).join(', '));
      setInterestsRaw((studentProfile.interests || []).join(', '));
      setAge(studentProfile.age ? String(studentProfile.age) : '');
      setStateVal(studentProfile.state || '');
      setDistrict(studentProfile.district || '');
      setQualification(studentProfile.qualification || '');
      setEmploymentStatus(studentProfile.employmentStatus || 'student');
      setGithubUrl(studentProfile.githubUrl || '');
      setLinkedinUrl(studentProfile.linkedinUrl || '');
    }
    if (businessProfile) {
      setBusinessName(businessProfile.businessName || '');
      setBusinessType(businessProfile.businessType || 'Startup');
      setIndustry(businessProfile.industry || '');
      setDescription(businessProfile.description || '');
      setCity(businessProfile.city || '');
      setStateVal(businessProfile.state || '');
      setWebsite(businessProfile.website || '');
    }
  }, [user, studentProfile, businessProfile]);

  if (!user) {
    return (
      <EmptyState
        icon={UserCircle2}
        title="Sign in to manage your profile"
        description="Update your skills, education, business information, and GovConnect details."
        action={
          <Link to="/auth" className="btn-primary">
            Sign In
          </Link>
        }
      />
    );
  }

  const saveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/profile/student', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: fullName.trim(),
          headline: headline.trim(),
          college: college.trim(),
          degree: degree.trim(),
          branch: branch.trim(),
          graduationYear: gradYear ? Number(gradYear) : null,
          bio: bio.trim(),
          skills: parseCsvTags(skillsRaw),
          interests: parseCsvTags(interestsRaw),
          age: age ? Number(age) : null,
          state: stateVal,
          district: district.trim(),
          qualification,
          employmentStatus,
          githubUrl: githubUrl.trim(),
          linkedinUrl: linkedinUrl.trim(),
        }),
      });
      await refreshUser();
      showToast('Student profile saved! Recommendations & GovConnect checks updated.', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/profile/business', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: fullName.trim(),
          businessName: businessName.trim(),
          businessType,
          industry: industry.trim(),
          description: description.trim(),
          city: city.trim(),
          state: stateVal,
          website: website.trim(),
        }),
      });
      await refreshUser();
      showToast('Business profile saved!', 'success');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (user.role === 'admin') {
    return (
      <div className="surface-card max-w-2xl p-6">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Administrator Profile
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Signed in as <strong>{user.fullName}</strong> ({user.email}).
        </p>
        <p className="mt-1 text-xs text-slate-500">Role: System Administrator</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          {user.role === 'student' ? 'Student Profile' : 'Business Profile'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {user.role === 'student'
            ? 'Your skills, interests, and eligibility details power project matching and GovConnect.'
            : 'Help students understand your organisation before applying to your projects.'}
        </p>
      </div>

      {user.role === 'student' ? (
        <form onSubmit={saveStudent} className="surface-card space-y-6 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Full Name *</label>
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-text">Headline</label>
              <input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Frontend Developer & UI Designer"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text">College / University</label>
              <input value={college} onChange={(e) => setCollege(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-text">Degree</label>
              <input value={degree} onChange={(e) => setDegree(e.target.value)} placeholder="B.Tech / B.Sc / B.Com" className="input-field" />
            </div>
            <div>
              <label className="label-text">Branch & Grad Year</label>
              <div className="grid grid-cols-3 gap-2">
                <input
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="Branch"
                  className="input-field col-span-2"
                />
                <input
                  type="number"
                  value={gradYear}
                  onChange={(e) => setGradYear(e.target.value)}
                  placeholder="2027"
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="label-text">Short Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="input-field resize-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Skills (comma-separated)</label>
              <input
                value={skillsRaw}
                onChange={(e) => setSkillsRaw(e.target.value)}
                placeholder="React, Figma, Content Writing, Excel"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Interests (comma-separated)</label>
              <input
                value={interestsRaw}
                onChange={(e) => setInterestsRaw(e.target.value)}
                placeholder="Web Development, Graphic Design"
                className="input-field"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5 dark:border-slate-800">
            <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white">
              GovConnect Eligibility Details
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Used strictly for preliminary client-visible eligibility matching — never shared on
              your public portfolio.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="label-text">Age</label>
                <input type="number" min={14} max={80} value={age} onChange={(e) => setAge(e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="label-text">State / UT</label>
                <select value={stateVal} onChange={(e) => setStateVal(e.target.value)} className="input-field">
                  <option value="">Select state...</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">District</label>
                <input value={district} onChange={(e) => setDistrict(e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="label-text">Highest / Current Qualification</label>
                <select value={qualification} onChange={(e) => setQualification(e.target.value)} className="input-field">
                  <option value="">Select qualification...</option>
                  {QUALIFICATIONS.map((q) => (
                    <option key={q} value={q}>{q}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">Employment Status</label>
                <select value={employmentStatus} onChange={(e) => setEmploymentStatus(e.target.value)} className="input-field">
                  <option value="student">Current Student</option>
                  <option value="recent_graduate">Recent Graduate</option>
                  <option value="unemployed">Seeking Employment</option>
                  <option value="self_employed">Self-Employed / Freelancer</option>
                  <option value="employed">Employed</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">GitHub URL</label>
              <input type="url" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-text">LinkedIn URL</label>
              <input type="url" value={linkedinUrl} onChange={(e) => setLinkedinUrl(e.target.value)} className="input-field" />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={saveBusiness} className="surface-card space-y-5 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Contact Person Name *</label>
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-text">Business / NGO Name *</label>
              <input required value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="input-field" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Organisation Type</label>
              <select value={businessType} onChange={(e) => setBusinessType(e.target.value)} className="input-field">
                <option value="Startup">Startup</option>
                <option value="Small Shop">Small Shop</option>
                <option value="Small Business">Small Business</option>
                <option value="NGO">NGO</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="label-text">Industry</label>
              <input value={industry} onChange={(e) => setIndustry(e.target.value)} className="input-field" />
            </div>
          </div>
          <div>
            <label className="label-text">About Your Business</label>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="input-field resize-none" />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text">City</label>
              <input value={city} onChange={(e) => setCity(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-text">State</label>
              <select value={stateVal} onChange={(e) => setStateVal(e.target.value)} className="input-field">
                <option value="">Select state...</option>
                {INDIAN_STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Website</label>
              <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} className="input-field" />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Business Profile'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
