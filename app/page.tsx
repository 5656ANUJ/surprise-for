import { ConfettiProvider } from '@/components/ConfettiProvider';
import { BirthdayExperience } from '@/components/BirthdayExperience';

export default function HomePage() {
  return (
    <ConfettiProvider>
      <BirthdayExperience />
    </ConfettiProvider>
  );
}
