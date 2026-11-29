import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/Badge";
import { attendanceRecords, getMemberById } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import { CheckCircle, XCircle, MinusCircle } from "lucide-react";

export default function AttendancePage() {
  return (
    <div>
      <PageHeader
        title="出席紀錄"
        description="查看各活動的團員出席狀況"
      />

      <div className="space-y-4">
        {attendanceRecords.map((record) => {
          const total =
            record.present.length +
            record.absent.length +
            record.excused.length;
          const rate =
            total > 0
              ? Math.round((record.present.length / total) * 100)
              : 0;

          return (
            <article key={record.id} className="card p-5">
              <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-semibold text-gray-800">
                    {record.activityTitle}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {formatDate(record.date)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className="bg-scout-green/10 text-scout-green">
                    出席率 {rate}%
                  </Badge>
                  <span className="text-xs text-gray-400">
                    {record.present.length}/{total} 人出席
                  </span>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-green-700">
                    <CheckCircle className="h-3.5 w-3.5" />
                    出席 ({record.present.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {record.present.map((id) => {
                      const member = getMemberById(id);
                      return (
                        <span
                          key={id}
                          className="rounded-full bg-green-50 px-2.5 py-0.5 text-xs text-green-700"
                        >
                          {member?.name ?? id}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-red-600">
                    <XCircle className="h-3.5 w-3.5" />
                    缺席 ({record.absent.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {record.absent.length === 0 ? (
                      <span className="text-xs text-gray-400">無</span>
                    ) : (
                      record.absent.map((id) => {
                        const member = getMemberById(id);
                        return (
                          <span
                            key={id}
                            className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs text-red-600"
                          >
                            {member?.name ?? id}
                          </span>
                        );
                      })
                    )}
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-yellow-700">
                    <MinusCircle className="h-3.5 w-3.5" />
                    請假 ({record.excused.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {record.excused.length === 0 ? (
                      <span className="text-xs text-gray-400">無</span>
                    ) : (
                      record.excused.map((id) => {
                        const member = getMemberById(id);
                        return (
                          <span
                            key={id}
                            className="rounded-full bg-yellow-50 px-2.5 py-0.5 text-xs text-yellow-700"
                          >
                            {member?.name ?? id}
                          </span>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {attendanceRecords.length === 0 && (
        <p className="py-8 text-center text-sm text-gray-400">
          尚無出席紀錄
        </p>
      )}
    </div>
  );
}
