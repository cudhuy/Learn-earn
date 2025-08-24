import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { Upload, File, X, CheckCircle, Loader2, Image, Video } from 'lucide-react';
import { uploadThing } from '../../lib/integrations/uploadthing';
import toast from 'react-hot-toast';

interface FileUploaderProps {
  onUpload: (url: string) => void;
  accept?: 'image' | 'video' | 'all';
  maxSize?: number; // in MB
  className?: string;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  onUpload,
  accept = 'all',
  maxSize = 10,
  className = ''
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<Array<{
    name: string;
    url: string;
    size: number;
  }>>([]);

  const getAcceptedTypes = () => {
    if (accept === 'image') {
      return {
        'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
        'video/*': []
      };
    }
    if (accept === 'video') {
      return {
        'image/*': [],
        'video/*': ['.mp4', '.mov', '.avi', '.mkv']
      };
    }
    return {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp'],
      'video/*': ['.mp4', '.mov', '.avi', '.mkv']
    };
  };

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    setUploading(true);
    try {
      for (const file of acceptedFiles) {
        // Check file size
        if (file.size > maxSize * 1024 * 1024) {
          toast.error(`File ${file.name} is too large. Max size: ${maxSize}MB`);
          continue;
        }

        // Upload file
        const result = accept === 'video' 
          ? await uploadThing.uploadVideo(file)
          : await uploadThing.uploadImage(file);

        if (result.success) {
          const uploadedFile = {
            name: file.name,
            url: result.url,
            size: file.size
          };
          
          setUploadedFiles(prev => [...prev, uploadedFile]);
          onUpload(result.url);
          toast.success(`${file.name} uploaded successfully!`);
        } else {
          toast.error(`Failed to upload ${file.name}`);
        }
      }
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  }, [accept, maxSize, onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: getAcceptedTypes(),
    maxSize: maxSize * 1024 * 1024,
    multiple: false
  });

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getIcon = () => {
    switch (accept) {
      case 'image':
        return <Image className="w-8 h-8" />;
      case 'video':
        return <Video className="w-8 h-8" />;
      default:
        return <Upload className="w-8 h-8" />;
    }
  };

  const getLabel = () => {
    switch (accept) {
      case 'image':
        return 'Drop images here or click to browse';
      case 'video':
        return 'Drop videos here or click to browse';
      default:
        return 'Drop files here or click to browse';
    }
  };

  return (
    <div className={className}>
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-purple-500 bg-purple-50'
            : 'border-gray-300 hover:border-purple-400 hover:bg-gray-50'
        }`}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center space-y-4">
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`p-3 rounded-full ${
              isDragActive ? 'bg-purple-100 text-purple-600' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {uploading ? (
              <Loader2 className="w-8 h-8 animate-spin" />
            ) : (
              getIcon()
            )}
          </motion.div>
          
          <div>
            <p className="text-lg font-medium text-gray-900">
              {uploading ? 'Uploading...' : getLabel()}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              Max file size: {maxSize}MB
            </p>
          </div>
        </div>
      </div>

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <div className="mt-4 space-y-2">
          <h4 className="text-sm font-medium text-gray-900">Uploaded Files</h4>
          {uploadedFiles.map((file, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg"
            >
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-green-900">{file.name}</p>
                  <p className="text-xs text-green-700">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              </div>
              <button
                onClick={() => removeFile(index)}
                className="text-green-600 hover:text-green-800"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};