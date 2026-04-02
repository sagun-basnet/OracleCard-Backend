import multer from 'multer';
import { activeStorageConfig } from '../utils/storage';

const storage = multer.diskStorage(activeStorageConfig);

const upload = multer({ storage: storage });

export default upload;