
export default function CandidateBackground({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen isolate bg-slate-100">
      {/* Background Image */}
      <div
        className="fixed inset-0 -z-20 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/images/candidate-bg.jpg')",
        }}
      />

      {/* Blur and Overlay */}
      <div className="fixed inset-0 -z-10 backdrop-blur-[3px] bg-white/75" />

      {/* Page Content */}
      <div className="relative min-h-screen">
        {children}
      </div>
    </div>
  );
}
