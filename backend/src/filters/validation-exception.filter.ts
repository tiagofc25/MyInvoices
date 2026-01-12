import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  BadRequestException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

/**
 * Filtre d'exception pour transformer les erreurs de validation
 * en format cohérent avec des codes d'erreur spécifiques
 */
@Catch(BadRequestException)
export class ValidationExceptionFilter implements ExceptionFilter {
  catch(exception: BadRequestException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const exceptionResponse = exception.getResponse();

    // Vérifier si c'est une erreur de validation (format de class-validator)
    // Les erreurs de validation ont un message qui est un tableau
    // Les exceptions personnalisées ont un message qui est une string et un champ 'error'
    const isValidationError = 
      typeof exceptionResponse === 'object' &&
      'message' in exceptionResponse &&
      Array.isArray(exceptionResponse.message) &&
      !('error' in exceptionResponse); // Les exceptions personnalisées ont un champ 'error'

    if (isValidationError) {
      // C'est une erreur de validation
      const validationErrors = exceptionResponse.message as string[];
      
      // Transformer chaque erreur en format cohérent
      const formattedErrors = validationErrors.map((errorMessage) => {
        return this.formatValidationError(errorMessage);
      });

      // Si une seule erreur, retourner le format simple
      if (formattedErrors.length === 1) {
        response.status(HttpStatus.BAD_REQUEST).json(formattedErrors[0]);
      } else {
        // Plusieurs erreurs, retourner un format avec toutes les erreurs
        response.status(HttpStatus.BAD_REQUEST).json({
          error: 'VALIDATION_ERROR',
          message: 'Plusieurs erreurs de validation',
          errors: formattedErrors,
          statusCode: HttpStatus.BAD_REQUEST,
        });
      }
    } else {
      // Erreur BadRequestException standard, laisser passer tel quel
      response.status(exception.getStatus()).json(exceptionResponse);
    }
  }

  /**
   * Formate un message d'erreur de validation en format cohérent
   * Exemple: "street_number must be shorter than or equal to 10 characters"
   * -> { error: "FIELD_TOO_LONG", message: "...", field: "street_number", ... }
   */
  private formatValidationError(errorMessage: string): {
    error: string;
    message: string;
    field?: string;
    statusCode: number;
  } {
    // Extraire le nom du champ si présent
    const fieldMatch = errorMessage.match(/^(\w+)\s/);
    const field = fieldMatch ? fieldMatch[1] : undefined;

    // Déterminer le type d'erreur et créer le code d'erreur approprié
    let errorCode: string;
    let formattedMessage: string = errorMessage;

    if (errorMessage.includes('must be shorter than or equal to')) {
      const maxLengthMatch = errorMessage.match(/(\d+)\s+characters/);
      const maxLength = maxLengthMatch ? maxLengthMatch[1] : '';
      errorCode = field ? `${field.toUpperCase()}_TOO_LONG` : 'FIELD_TOO_LONG';
      formattedMessage = field
        ? `Le champ ${field} doit contenir au maximum ${maxLength} caractères`
        : errorMessage;
    } else if (errorMessage.includes('must be longer than or equal to')) {
      const minLengthMatch = errorMessage.match(/(\d+)\s+characters/);
      const minLength = minLengthMatch ? minLengthMatch[1] : '';
      errorCode = field ? `${field.toUpperCase()}_TOO_SHORT` : 'FIELD_TOO_SHORT';
      formattedMessage = field
        ? `Le champ ${field} doit contenir au minimum ${minLength} caractères`
        : errorMessage;
    } else if (errorMessage.includes('must be exactly')) {
      const lengthMatch = errorMessage.match(/(\d+)\s+characters/);
      const length = lengthMatch ? lengthMatch[1] : '';
      errorCode = field ? `${field.toUpperCase()}_INVALID_LENGTH` : 'FIELD_INVALID_LENGTH';
      formattedMessage = field
        ? `Le champ ${field} doit contenir exactement ${length} caractères`
        : errorMessage;
    } else if (errorMessage.includes('must be a valid email')) {
      errorCode = field ? `${field.toUpperCase()}_INVALID_EMAIL` : 'INVALID_EMAIL';
      formattedMessage = field
        ? `Le champ ${field} doit être une adresse email valide`
        : 'Adresse email invalide';
    } else if (errorMessage.includes('must be a valid URL')) {
      errorCode = field ? `${field.toUpperCase()}_INVALID_URL` : 'INVALID_URL';
      formattedMessage = field
        ? `Le champ ${field} doit être une URL valide`
        : 'URL invalide';
    } else if (errorMessage.includes('must be a number')) {
      errorCode = field ? `${field.toUpperCase()}_INVALID_NUMBER` : 'INVALID_NUMBER';
      formattedMessage = field
        ? `Le champ ${field} doit être un nombre`
        : 'Valeur numérique requise';
    } else if (errorMessage.includes('must match')) {
      errorCode = field ? `${field.toUpperCase()}_INVALID_FORMAT` : 'INVALID_FORMAT';
      formattedMessage = field
        ? `Le format du champ ${field} est invalide`
        : 'Format invalide';
    } else if (errorMessage.includes('should not be empty') || errorMessage.includes('is required')) {
      errorCode = field ? `${field.toUpperCase()}_REQUIRED` : 'FIELD_REQUIRED';
      formattedMessage = field
        ? `Le champ ${field} est requis`
        : 'Ce champ est requis';
    } else if (errorMessage.includes('must be an enum value')) {
      errorCode = field ? `${field.toUpperCase()}_INVALID_ENUM` : 'INVALID_ENUM';
      formattedMessage = field
        ? `La valeur du champ ${field} n'est pas valide`
        : 'Valeur non autorisée';
    } else {
      // Erreur générique
      errorCode = field ? `${field.toUpperCase()}_VALIDATION_ERROR` : 'VALIDATION_ERROR';
      formattedMessage = errorMessage;
    }

    return {
      error: errorCode,
      message: formattedMessage,
      ...(field && { field }),
      statusCode: HttpStatus.BAD_REQUEST,
    };
  }
}

