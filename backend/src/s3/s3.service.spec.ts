import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { S3Service } from './s3.service';

describe('S3Service', () => {
  let service: S3Service;
  let configService: ConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        S3Service,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config: Record<string, string> = {
                aws_region: 'eu-west-3',
                aws_bucket_name: 'test-bucket',
                aws_access_key_id: 'test-key',
                aws_secret_access_key: 'test-secret',
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<S3Service>(S3Service);
    configService = module.get<ConfigService>(ConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('extractKeyFromUrl', () => {
    it('should extract key from AWS S3 URL', () => {
      const url =
        'https://test-bucket.s3.eu-west-3.amazonaws.com/Groupe_07/profil/123_1234567890.jpg';
      const key = service.extractKeyFromUrl(url);
      expect(key).toBe('Groupe_07/profil/123_1234567890.jpg');
    });

    it('should extract key from Scaleway S3 URL (bucket-name format)', () => {
      const url =
        'https://test-bucket.s3.fr-par.scw.cloud/Groupe_07/profil/123_1234567890.jpg';
      const key = service.extractKeyFromUrl(url);
      expect(key).toBe('Groupe_07/profil/123_1234567890.jpg');
    });

    it('should extract key from Scaleway S3 URL (domain format)', () => {
      const url =
        'https://s3.fr-par.scw.cloud/test-bucket/Groupe_07/profil/123_1234567890.jpg';
      const key = service.extractKeyFromUrl(url);
      expect(key).toBe('Groupe_07/profil/123_1234567890.jpg');
    });

    it('should extract key from custom endpoint URL', () => {
      const url =
        'https://custom-endpoint.com/test-bucket/Groupe_07/profil/123_1234567890.jpg';
      const key = service.extractKeyFromUrl(url);
      expect(key).toBe('Groupe_07/profil/123_1234567890.jpg');
    });

    it('should return null for invalid URL', () => {
      const url = 'invalid-url';
      const key = service.extractKeyFromUrl(url);
      expect(key).toBeNull();
    });
  });
});

