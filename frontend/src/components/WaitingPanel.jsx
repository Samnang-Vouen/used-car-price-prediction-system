export default function WaitingPanel({ idle = false }) {
  return (
    <div className="flex flex-col items-center justify-center flex-1
                    min-h-[260px] md:min-h-[380px] xl:min-h-[460px]
                    text-center px-4 py-6 md:py-10 select-none">
      {idle ? (
        <>
          <div className="w-20 h-20 md:w-32 md:h-32 xl:w-40 xl:h-40
                          rounded-full border-2 border-dashed border-gray-200
                          flex items-center justify-center
                          mb-4 md:mb-6">
            <svg className="w-9 h-9 md:w-14 md:h-14 xl:w-18 xl:h-18 text-gray-300"
              fill="none" viewBox="0 0 24 24"
              stroke="currentColor" strokeWidth={1.2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M9 17a2 2 0 11-4 0 2 2 0 014 0zm10 0a2 2 0 11-4 0 2 2 0 014 0M3 11l2-6h14l2 6M3 11h18" />
            </svg>
          </div>
          <p className="text-base md:text-xl xl:text-2xl font-bold text-gray-400">
            Waiting for result
          </p>
          <p className="mt-2 text-xs md:text-sm xl:text-base text-gray-400 max-w-xs">
            Fill in all car details on the left and click{' '}
            <span className="font-semibold text-gray-600">Predict Price</span>.
          </p>
        </>
      ) : (
        <>
          <div className="relative w-16 h-16 md:w-24 md:h-24 xl:w-28 xl:h-28 mb-4 md:mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-gray-100" />
            <div className="absolute inset-0 rounded-full border-4 border-gray-600
                            border-t-transparent animate-spin" />
          </div>
          <p className="text-base md:text-xl xl:text-2xl font-bold text-gray-500">Predicting…</p>
          <p className="mt-2 text-xs md:text-sm xl:text-base text-gray-400">
            Running the model, hold on a moment.
          </p>
        </>
      )}
    </div>
  )
}
