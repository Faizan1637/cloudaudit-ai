// src/lib/azure-storage.ts
// Handles all Azure Blob Storage operations from the browser

export interface SasTokenResponse {
  sasToken: string;
  blobUrl: string;
  blobName: string;
}

export interface AuditResult {
  summary: string;
  sensitive_data: {
    emails: string[];
    phones: string[];
    found: boolean;
  };
  category: string;
  confidence: number;
  processed_at: string;
  file_name: string;
}

const FUNCTION_URL = process.env.NEXT_PUBLIC_AZURE_FUNCTION_URL || '';
const RESULTS_CONTAINER = process.env.NEXT_PUBLIC_RESULTS_CONTAINER || 'results';
const STORAGE_ACCOUNT = process.env.NEXT_PUBLIC_AZURE_STORAGE_ACCOUNT || '';

/**
 * Step 1: Request a SAS token from your Azure Function.
 * This is the secure way — your storage key never touches the browser.
 */
export async function getSasToken(fileName: string, fileType: string): Promise<SasTokenResponse> {
  const response = await fetch(`${FUNCTION_URL}/GenerateSasToken`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileName, fileType }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to get SAS token: ${error}`);
  }

  return response.json();
}

/**
 * Step 2: Upload the file directly to Azure Blob Storage using the SAS token.
 * The SAS token gives temporary, scoped write permission — very secure.
 */
export async function uploadToBlobStorage(
  file: File,
  sasData: SasTokenResponse,
  onProgress: (percent: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    // Track upload progress
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}: ${xhr.responseText}`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during upload'));

    // PUT request directly to Azure Blob Storage with SAS token
    xhr.open('PUT', `${sasData.blobUrl}?${sasData.sasToken}`);
    xhr.setRequestHeader('x-ms-blob-type', 'BlockBlob');
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    xhr.send(file);
  });
}

/**
 * Step 3: Poll Azure Blob Storage for the AI result JSON.
 * The Azure Function saves results to the 'results' container with the same blob name + .json
 */
export async function pollForResult(
  blobName: string,
  maxAttempts = 30,
  intervalMs = 3000
): Promise<AuditResult> {
  // The result file will be named: {blobName}.json
  const resultBlobName = `${blobName}.json`;
  const resultUrl = `https://${STORAGE_ACCOUNT}.blob.core.windows.net/${RESULTS_CONTAINER}/${resultBlobName}`;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetch(resultUrl, { cache: 'no-store' });

      if (response.ok) {
        const result: AuditResult = await response.json();
        return result;
      }

      // 404 means the AI hasn't finished yet — keep waiting
      if (response.status !== 404) {
        throw new Error(`Unexpected status ${response.status} when polling for results`);
      }
    } catch (err) {
      // Network errors during polling are okay, keep trying
      if (attempt === maxAttempts) throw err;
    }

    // Wait before next attempt
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }

  throw new Error('AI processing timed out. Please try again.');
}
