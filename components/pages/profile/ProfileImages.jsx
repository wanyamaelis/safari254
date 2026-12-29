import { UploadCoverPhoto } from "@/components/pages/profile/ui/UploadCoverPhoto";
import { ProfileAvatar } from "@/components/pages/profile/ui/ProfileAvatar";
import Image from "next/image";

export function ProfileImages({ avatar, cover, name, email }) {
  return (
    <div className="relative">
      <div className="relative h-44 overflow-hidden rounded-lg border border-[#e7e7e7] bg-[#003580] sm:h-56">
        <Image
          width={1440}
          height={350}
          src={cover}
          alt="Profile cover photo"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute bottom-4 right-4 z-10">
          <UploadCoverPhoto />
        </div>
      </div>
      <div className="relative -mt-12 flex flex-col items-center gap-4 px-4 sm:flex-row sm:items-end sm:px-6">
        <ProfileAvatar avatar={avatar} />
        <div className="pb-1 text-center sm:text-left">
          <h2 className="text-2xl font-bold text-[#003580]">{name}</h2>
          <p className="text-sm text-[#595959]">{email}</p>
        </div>
      </div>
    </div>
  );
}
