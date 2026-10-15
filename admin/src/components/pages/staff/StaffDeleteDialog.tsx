import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import type { StaffUser } from '@/types/staff';

export function StaffDeleteDialog({
  record,
  submitting,
  onCancel,
  onConfirm,
}: {
  record: StaffUser | null;
  submitting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog open={!!record} onOpenChange={(open) => !open && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            Remove {record?.fullName}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This will deactivate the staff account and remove it from your team.
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={submitting}>Keep member</AlertDialogCancel>
          <Button
            className="delete-confirm"
            onClick={onConfirm}
            disabled={submitting}
          >
            {submitting ? 'Removing…' : 'Remove member'}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}