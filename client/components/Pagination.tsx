import { useGlobeStore } from "@/store/useGlobeStore";
import { useAuth } from "@clerk/nextjs";

function Pagination() {
    const pagination = useGlobeStore((state) => state.pagination)
    const handlePagination = useGlobeStore((state) => state.handlePagination)
    const { getToken } = useAuth()
    if (!pagination) return
    const paginationHandler = async (page: number) => {
        const token = await getToken()
        handlePagination(page, token)
    }
    return (
        <div className="flex items-center justify-center gap-3 py-4">
            {pagination.currentPage > 1 && (
                <button
                    onClick={() => paginationHandler(pagination.currentPage - 1)}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-700 rounded-lg transition-all"
                >
                    Prev
                </button>
            )}
            <div className="px-3 py-1 text-xs font-mono font-medium text-slate-300 bg-slate-900/80 border border-slate-800 rounded-lg">
                <span className="text-sky-400 font-bold">{pagination.currentPage}</span>
                <span className="text-slate-500 mx-1">/</span>
                <span>{pagination.totalPages}</span>
            </div>
            {pagination.currentPage < pagination.totalPages && (
                <button
                    onClick={() => paginationHandler(pagination.currentPage + 1)}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 active:scale-95 border border-slate-700 rounded-lg transition-all"
                >
                    Next
                </button>
            )}
        </div>
    )
}

export default Pagination