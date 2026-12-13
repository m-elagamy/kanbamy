import { FileText } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PrivacyPolicy from "./privacy-policy";
import TermsOfService from "./terms-of-service";

type LegalDocumentModalProps = {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  defaultTab?: "privacy" | "terms";
};

export function LegalDocumentModal({
  isOpen,
  setIsOpen,
  defaultTab = "privacy",
}: LegalDocumentModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="flex max-h-[calc(100dvh-3rem)] min-h-0 flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogHeader className="border-border/60 shrink-0 border-b px-4 py-4 pr-12 sm:px-6">
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold sm:text-xl">
            <FileText className="text-primary size-5 shrink-0" />
            Legal Documents
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
            Review how Kanbamy handles your data and the terms for using the
            hosted service.
          </DialogDescription>
        </DialogHeader>
        <Tabs
          defaultValue={defaultTab}
          className="flex min-h-0 flex-1 flex-col gap-0"
        >
          <div className="px-4 pt-3 sm:px-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="privacy">Privacy Policy</TabsTrigger>
              <TabsTrigger value="terms">Terms of Service</TabsTrigger>
            </TabsList>
          </div>
          <TabsContent
            value="privacy"
            className="mt-0 flex min-h-0 flex-1 flex-col"
          >
            <ScrollArea className="h-[min(60dvh,32rem)] px-4 py-4 sm:px-6">
              <PrivacyPolicy />
            </ScrollArea>
          </TabsContent>
          <TabsContent
            value="terms"
            className="mt-0 flex min-h-0 flex-1 flex-col"
          >
            <ScrollArea className="h-[min(60dvh,32rem)] px-4 py-4 sm:px-6">
              <TermsOfService />
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
