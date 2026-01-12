import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  CreateBucketCommand,
  HeadBucketCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class S3Service {
  private readonly logger = new Logger(S3Service.name);
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly region: string;
  private readonly endpoint: string | undefined;

  constructor(private readonly configService: ConfigService) {
    this.region =
      this.configService.get<string>('storage_region') || 'fr-par';
    this.bucketName = this.configService.get<string>('storage_bucket') || '';
    this.endpoint = this.configService.get<string>('storage_endpoint');

    const accessKeyId =
      this.configService.get<string>('aws_access_key_id') || '';
    const secretAccessKey =
      this.configService.get<string>('aws_secret_access_key') || '';

    const s3Config: any = {
      region: this.region,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    };

    // Si un endpoint personnalisé est fourni (Scaleway, etc.), l'utiliser
    if (this.endpoint) {
      s3Config.endpoint = this.endpoint;
      s3Config.forcePathStyle = false; // Scaleway utilise le style path virtuel
    }

    this.s3Client = new S3Client(s3Config);

    if (!this.bucketName) {
      this.logger.warn('Storage bucket name not configured');
    }

    if (!accessKeyId || !secretAccessKey) {
      this.logger.warn(
        'AWS credentials not configured. S3 operations will fail.',
      );
    }
  }

  /**
   * Upload un fichier vers S3
   * @param key - Clé du fichier (chemin dans le bucket, ex: "Groupe_07/profil/photo.jpg")
   * @param file - Buffer du fichier
   * @param contentType - Type MIME du fichier
   * @returns URL du fichier uploadé
   */
  async uploadFile(
    key: string,
    file: Buffer,
    contentType: string,
  ): Promise<string> {
    try {
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: file,
        ContentType: contentType,
        ACL: 'public-read', // Rendre le fichier public (compatible Scaleway)
      });

      await this.s3Client.send(command);

      // Construire l'URL publique du fichier
      let fileUrl: string;
      if (this.endpoint) {
        // Pour Scaleway ou autres providers avec endpoint personnalisé
        // Format Scaleway: https://bucket-name.s3.region.scw.cloud/key
        // Format endpoint générique: https://endpoint/bucket-name/key
        if (this.endpoint.includes('scw.cloud')) {
          // Scaleway utilise le format: bucket-name.s3.region.scw.cloud
          const endpointHost = this.endpoint.replace(/^https?:\/\//, '').replace(/\/$/, '');
          fileUrl = `https://${this.bucketName}.${endpointHost}/${key}`;
        } else {
          // Autre provider avec endpoint personnalisé
          const baseUrl = this.endpoint.replace(/\/$/, ''); // Retirer le slash final
          fileUrl = `${baseUrl}/${this.bucketName}/${key}`;
        }
      } else {
        // Pour AWS S3 standard
        fileUrl = `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${key}`;
      }

      this.logger.log(`File uploaded successfully: ${key} -> ${fileUrl}`);
      return fileUrl;
    } catch (error: any) {
      this.logger.error(
        `Error uploading file to S3: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to upload file to S3: ${error.message}`);
    }
  }

  /**
   * Upload une photo de profil
   * @param userId - ID de l'utilisateur
   * @param file - Buffer du fichier
   * @param contentType - Type MIME du fichier
   * @param originalFileName - Nom original du fichier
   * @returns URL du fichier uploadé
   */
  async uploadProfilePhoto(
    userId: number,
    file: Buffer,
    contentType: string,
    originalFileName: string,
  ): Promise<string> {
    const extension = originalFileName.split('.').pop() || 'jpg';
    const key = `Groupe_07/profil/${userId}_${Date.now()}.${extension}`;
    return this.uploadFile(key, file, contentType);
  }

  /**
   * Upload un logo d'entreprise
   * @param companyId - ID de l'entreprise
   * @param file - Buffer du fichier
   * @param contentType - Type MIME du fichier
   * @param originalFileName - Nom original du fichier
   * @returns URL du fichier uploadé
   */
  async uploadCompanyLogo(
    companyId: number,
    file: Buffer,
    contentType: string,
    originalFileName: string,
  ): Promise<string> {
    const extension = originalFileName.split('.').pop() || 'jpg';
    const key = `company/logo/${companyId}_${Date.now()}.${extension}`;
    return this.uploadFile(key, file, contentType);
  }

  /**
   * Récupère un fichier depuis S3
   * @param key - Clé du fichier
   * @returns Buffer du fichier
   */
  async getFile(key: string): Promise<Buffer> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      const response = await this.s3Client.send(command);
      const chunks: Uint8Array[] = [];

      if (response.Body) {
        for await (const chunk of response.Body as any) {
          chunks.push(chunk);
        }
      }

      return Buffer.concat(chunks);
    } catch (error) {
      this.logger.error(`Error getting file from S3: ${error.message}`, error);
      throw new Error(`Failed to get file from S3: ${error.message}`);
    }
  }

  /**
   * Génère une URL signée pour accéder à un fichier (valide temporairement)
   * @param key - Clé du fichier
   * @param expiresIn - Durée de validité en secondes (défaut: 3600 = 1h)
   * @returns URL signée
   */
  async getSignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      const url = await getSignedUrl(this.s3Client, command, { expiresIn });
      return url;
    } catch (error) {
      this.logger.error(
        `Error generating signed URL: ${error.message}`,
        error,
      );
      throw new Error(`Failed to generate signed URL: ${error.message}`);
    }
  }

  /**
   * Supprime un fichier de S3
   * @param key - Clé du fichier
   */
  async deleteFile(key: string): Promise<void> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      await this.s3Client.send(command);
      this.logger.log(`File deleted successfully: ${key}`);
    } catch (error) {
      this.logger.error(`Error deleting file from S3: ${error.message}`, error);
      throw new Error(`Failed to delete file from S3: ${error.message}`);
    }
  }

  /**
   * Vérifie si un fichier existe dans S3
   * @param key - Clé du fichier
   * @returns true si le fichier existe, false sinon
   */
  async fileExists(key: string): Promise<boolean> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucketName,
        Key: key,
      });

      await this.s3Client.send(command);
      return true;
    } catch (error: any) {
      if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
        return false;
      }
      this.logger.error(
        `Error checking file existence: ${error.message}`,
        error,
      );
      throw error;
    }
  }

  /**
   * Crée un bucket dans le stockage S3/Scaleway
   * @param bucketName - Nom du bucket à créer (optionnel, utilise celui de la config si non fourni)
   * @returns Message de confirmation
   */
  async createBucket(bucketName?: string): Promise<string> {
    const targetBucket = bucketName || this.bucketName;

    if (!targetBucket) {
      throw new Error('Bucket name is required');
    }

    try {
      // Vérifier si le bucket existe déjà
      const headCommand = new HeadBucketCommand({
        Bucket: targetBucket,
      });

      try {
        await this.s3Client.send(headCommand);
        this.logger.log(`Bucket ${targetBucket} already exists`);
        return `Bucket ${targetBucket} already exists`;
      } catch (error: any) {
        // Si le bucket n'existe pas, on continue pour le créer
        if (
          error.name !== 'NotFound' &&
          error.$metadata?.httpStatusCode !== 404
        ) {
          throw error;
        }
      }

      // Créer le bucket
      const command = new CreateBucketCommand({
        Bucket: targetBucket,
      });

      await this.s3Client.send(command);
      this.logger.log(`Bucket ${targetBucket} created successfully`);
      return `Bucket ${targetBucket} created successfully`;
    } catch (error: any) {
      this.logger.error(
        `Error creating bucket: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to create bucket: ${error.message}`);
    }
  }

  /**
   * Extrait la clé S3 depuis une URL complète
   * @param url - URL complète du fichier
   * @returns Clé S3 (chemin dans le bucket)
   */
  extractKeyFromUrl(url: string): string | null {
    try {
      // Format AWS: https://bucket-name.s3.region.amazonaws.com/key
      // Format Scaleway: https://s3.region.scw.cloud/bucket-name/key ou https://bucket-name.s3.region.scw.cloud/key
      // Format endpoint personnalisé: https://endpoint/bucket-name/key
      
      // Pour AWS S3: le bucket est dans le domaine, la clé commence après le premier /
      const awsMatch = url.match(/https?:\/\/[^/]+\.s3\.[^/]+\.amazonaws\.com\/(.+)$/);
      if (awsMatch) {
        return awsMatch[1];
      }
      
      // Pour Scaleway avec format bucket-name.s3.region.scw.cloud/key
      const scalewayMatch = url.match(/https?:\/\/[^/]+\.s3\.[^/]+\.scw\.cloud\/(.+)$/);
      if (scalewayMatch) {
        return scalewayMatch[1];
      }
      
      // Pour Scaleway ou endpoint personnalisé: https://domain/bucket-name/key
      const genericMatch = url.match(/https?:\/\/[^/]+\/[^/]+\/(.+)$/);
      if (genericMatch) {
        return genericMatch[1];
      }
      
      return null;
    } catch (error: any) {
      this.logger.error(`Error extracting key from URL: ${error.message}`);
      return null;
    }
  }
}

