import { requireUser } from "@/lib/auth";
import ProfileForm from "./ProfileForm";

export default async function ProfilePage() {
  const user = await requireUser();
  return (
    <main className="page container" style={{ maxWidth: 560 }}>
      <div className="page-head"><div><h1>Profile</h1><p>{user.email}</p></div><span className="badge">{user.role}</span></div>
      <ProfileForm name={user.name} />
    </main>
  );
}
