"use client";
import React, { useState } from "react";
import { FileUpload } from "@/components/ui/file-upload";
import { AnimatePresence, motion } from "framer-motion";

interface FileUploaderProps {
  onUploadSuccess: (message: string, fileNames: string[]) => void;
  onUploadError: (error: string) => void;
}

export function FileUploader({
  onUploadSuccess,
  onUploadError,
}: FileUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleFileSelection = (files: File[]) => {
    setSelectedFiles(files);
  };

  const handleDone = async () => {
    if (selectedFiles.length === 0) {
      onUploadError("Please select at least one file before proceeding.");
      return;
    }

    // Validate file types
    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
      "image/png",
      "image/jpeg",
      "image/jpg",
    ];

    const invalidFiles = selectedFiles.filter(
      (file) => !validTypes.includes(file.type),
    );
    if (invalidFiles.length > 0) {
      onUploadError(
        `Invalid file type(s). Please upload PDF, Word, or Image files only.`,
      );
      return;
    }

    // Validate file sizes (50MB max)
    const oversizedFiles = selectedFiles.filter(
      (file) => file.size > 50 * 1024 * 1024,
    );
    if (oversizedFiles.length > 0) {
      onUploadError(
        `File(s) exceed 50MB limit: ${oversizedFiles.map((f) => f.name).join(", ")}`,
      );
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => {
        formData.append("files", file);
      });

      const response = await fetch(`/api/proposals/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        onUploadSuccess(
          data.message ||
            `Successfully uploaded ${selectedFiles.length} proposal(s)`,
          selectedFiles.map((f) => f.name),
        );
      } else {
        onUploadError(data.error || "An unknown error occurred during upload.");
      }
    } catch (error) {
      onUploadError("A network error occurred. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="relative w-full">
      <AnimatePresence>
        {isUploading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-lg bg-black/80 backdrop-blur-sm"
          >
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-neutral-600 border-t-green-500" />
            <h3 className="mt-4 text-white">Analyzing Proposals...</h3>
            <div className="mt-2 text-sm text-neutral-400 max-w-md text-center">
              {selectedFiles.map((file, idx) => (
                <p key={idx}>{file.name}</p>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <FileUpload onChange={handleFileSelection} />
      {selectedFiles.length > 0 && !isUploading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 flex justify-center"
        >
          <button
            onClick={handleDone}
            className="px-8 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-colors duration-200 shadow-lg hover:shadow-xl flex items-center gap-2"
          >
            <span>
              Done - Analyze {selectedFiles.length} Proposal
              {selectedFiles.length !== 1 ? "s" : ""}
            </span>
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 7l5 5m0 0l-5 5m5-5H6"
              />
            </svg>
          </button>
        </motion.div>
      )}
    </div>
  );
}
