import {
  KeyRound,
  ChevronRight,
  ShieldAlert,
  LogOut,
  Trash2,
} from "lucide-react";

const SettingsTab = ({ onChangePassword, onLogout }) => {
  return (
    <div className="np-card p-5 sm:p-6 md:p-8 space-y-5">
      {/* Header */}
      <div className="mb-1">
        <div className="np-eyebrow np-eyebrow--left mb-2">Preferences</div>
        <p className="np-display text-xl md:text-2xl">Account Settings</p>
        <p className="text-sm text-[#5f6b5c] mt-1.5">Manage your account preferences</p>
      </div>

      {/* Change Password */}
      <div className="np-panel flex justify-between items-center gap-4 p-4 sm:p-5">
        {/* Left */}
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="np-medallion w-11 h-11">
            <KeyRound size={18} strokeWidth={1.7} />
          </div>

          <div className="min-w-0">
            <p className="font-semibold text-[#1b261b]">Change Password</p>
            <p className="text-sm text-[#5f6b5c]">Update your password</p>
          </div>
        </div>

        {/* Right Button */}
        <button
          onClick={onChangePassword}
          className="np-btn-outline np-btn-sm shrink-0 px-3.5 sm:px-5 cursor-pointer"
          title="Update Password"
        >
          <span className="hidden sm:inline">Update</span>
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Delete Account Section */}
      <div className="rounded-[1.25rem] border border-[#9f2d20]/25 bg-[#9f2d20]/[0.03] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Left Content */}
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 shrink-0 rounded-full bg-[#9f2d20]/[0.07] ring-1 ring-[#9f2d20]/25 flex items-center justify-center text-[#9f2d20]">
            <Trash2 size={18} strokeWidth={1.7} /> {/* Change Icon */}
          </div>

          <div>
            <h3 className="np-display text-lg text-[#9f2d20]">
              Delete Account
            </h3>
            <p className="text-sm text-[#5f6b5c] mt-1 leading-relaxed">
              Permanently delete your account and all associated data. This
              action cannot be undone.
            </p>
          </div>
        </div>

        {/* Delete Button */}
        <button
          onClick={onLogout}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 rounded-full border border-[#9f2d20]/50 text-[#9f2d20] text-[0.68rem] font-semibold uppercase tracking-[0.14em] hover:bg-[#9f2d20] hover:border-[#9f2d20] hover:text-[#fffdf8] transition shrink-0 cursor-pointer"
        >
          <Trash2 size={15} />
          Delete Account
        </button>
      </div>
    </div>
  );
};

export default SettingsTab;
