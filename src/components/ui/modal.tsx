"use client";

import { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

type ModalProps = {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCloseAutoFocus?: (event: Event) => void;
  className?: string;
};

const Modal = ({
  title,
  description,
  children,
  open,
  onOpenChange,
  onCloseAutoFocus,
  className = "",
}: ModalProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && (
        <DialogContent
          className={className}
          onCloseAutoFocus={onCloseAutoFocus}
        >
          <DialogHeader className="text-left">
            <DialogTitle className="flex items-center gap-2 pr-8">
              {title}
            </DialogTitle>
            {description && (
              <DialogDescription>{description}</DialogDescription>
            )}
          </DialogHeader>
          {children}
        </DialogContent>
      )}
    </Dialog>
  );
};

export default Modal;
