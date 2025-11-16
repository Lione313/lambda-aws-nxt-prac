# Prueba Técnica NXT-ABOGADOS - Dilan Gutierrez

## Parte 2: Endpoint Serverless en AWS con TypeScript

Este documento describe la implementación de un endpoint REST para gestionar tareas (*to-do items*) usando **AWS Lambda**, **DynamoDB** y **API Gateway REST**. El objetivo es cumplir los requerimientos de la prueba técnica: manejo de métodos GET y POST, validación de datos, respuesta con códigos HTTP adecuados y despliegue en la nube.

---

## 1. Implementación de la Aplicación

### 1.1 Estructura del Proyecto

- **src/interfaces**: Contiene las interfaces TypeScript que definen los tipos de datos.  
  - `TodoItem.ts`: Define el objeto tarea (`id`, `titulo`, `completada`).  
  - `LambdaEvent.ts`: Define el evento HTTP que recibe la Lambda.  
  - `LambdaResponse.ts`: Define la estructura de respuesta HTTP de la Lambda.  

- **src/handler.ts**: Contiene la función Lambda principal.  
  - Maneja los métodos GET y POST.  
  - Valida que el campo `titulo` sea obligatorio y string.  
  - Genera un `id` único para cada tarea y asigna `completada=false` por defecto.  
  - Devuelve respuestas con códigos HTTP: 200, 201, 400, 405 y 500 según corresponda.  

### 1.2 Compilación a JavaScript

- TypeScript se compila a JS usando `tsc` con configuración en `tsconfig.json`.  
- La carpeta `dist` contiene `handler.js` y las interfaces compiladas.  
- Node modules necesarios se incluyen para Lambda (`@aws-sdk/client-dynamodb`, `@aws-sdk/lib-dynamodb`, `crypto`).  

---

## 2. Configuración de AWS

### 2.1 DynamoDB

- Crear tabla: `tec-practicantes-todo`  
  - Clave primaria: `id` (tipo string)  

- Rol IAM para Lambda:  
  - Permisos: **DynamoDB FullAccess**  
  - Permite a la Lambda leer y escribir en la tabla.  

### 2.2 Lambda Function

- Nombre: `todo-endpoint-ts`  
- Tiempo de ejecución: **Node.js 22.x**  
- Controlador: `handler.handler`  
- Memoria: 128 MB  
- Timeout: 3s  
- Subir `lambda.zip` que contiene:  
  - `handler.js`  
  - `node_modules`  

### 2.3 API Gateway REST

- Tipo: REST  
- Integración: Lambda Function (`todo-endpoint-ts`)  
- Métodos habilitados: GET, POST, OPTIONS  
- CORS habilitado para permitir llamadas desde clientes externos.  

---

## 3. Pruebas de la Aplicación

- URL pública de la API:  
https://emg5z3w9d5.execute-api.us-east-2.amazonaws.com/dev
### 3.1 GET - Obtener tareas

- Método: GET  
- Código de respuesta: 200 OK  
- Body de ejemplo:
[
{
"id": "e3081bc8-76fb-4340-b883-e0c7505d54e2",
"titulo": "Mi nueva tarea",
"completada": false
},
{
"id": "84b88f7e-54a8-4073-b919-6745927d7195",
"titulo": "Nueva tarea para las practicas nxt",
"completada": false
}
]


### 3.2 POST - Crear nueva tarea

- Método: POST  
- Payload de ejemplo:
{
"titulo": "Nueva tarea de prueba"
}
- Código de respuesta: 201 Created  
- Body de ejemplo:
{
"id": "random-generated-uuid",
"titulo": "Nueva tarea de prueba",
"completada": false
}
- Error si falta `titulo`:
{
"error": "El campo 'titulo' es obligatorio y debe ser un string"
}


### 3.3 OPTIONS - Soporte CORS

- Método: OPTIONS  
- Código de respuesta: 200 OK  


## 4. Despliegue Resumen

1. Compilar TypeScript a JavaScript:

2. Empaquetar Lambda:

3. Subir `lambda.zip` a Lambda en AWS.  
4. Asignar rol IAM con **DynamoDB FullAccess**.  
5. Configurar API Gateway REST, habilitar CORS y asociar Lambda.  
6. Probar API usando Postman, Insomnia o curl.  

---

Este README refleja toda lo que se hizo tras el transcurso del proyecto de nivel intermedio