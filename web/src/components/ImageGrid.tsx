import * as React from "react";
import {
  GatsbyImage,
  IGatsbyImageData,
} from "gatsby-plugin-image";
import Grid from "@mui/material/Grid";
import { Box, Stack, Typography } from "@mui/material";
import { getFontFamily } from "../utils";

const defaultNumColumns = 10
const maxWidthSingleImage = "28rem";

export interface ImageMetadata {
  caption: string;
  showCaption: boolean;
  width?: number;
  column?: number;
  year: number;
}

const Image: React.FC<{
  image: IGatsbyImageData;
  metadata: ImageMetadata;
  numColumns: number;
  maxWidth?: string;
  aspectRatio?: number;
  onClick?: () => void;
}> = (props) => {
  const [active, setActive] = React.useState(false);
  const hasAspectRatio = Boolean(props.aspectRatio && props.aspectRatio > 0);
  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: props.maxWidth,
        mx: "auto",
        position: "relative",
        aspectRatio: hasAspectRatio ? String(props.aspectRatio) : undefined,
        overflow: hasAspectRatio ? "hidden" : undefined,
        cursor: props.onClick ? "pointer" : undefined,
      }}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onClick={props.onClick}
    >
      {!active ? null : (
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            zIndex: 1,
            width: "100%",
            px: 1,
            pointerEvents: "none",
          }}
        >
          {!props.metadata.showCaption ? null : (
            <Typography
              color="white"
              variant="h5"
              sx={{
                textTransform: "uppercase",
                fontWeight: "bold",
                textAlign: "center",
                fontFamily: getFontFamily("Bebas Neue"),
              }}
            >
              {props.metadata.caption}
            </Typography>
          )}
          {!props.metadata.year ? null : (
            <Typography
              color="white"
              variant="h5"
              sx={{
                fontWeight: "bold",
                textAlign: "center",
                fontFamily: getFontFamily("Bebas Neue"),
              }}
            >
              {props.metadata.year}
            </Typography>
          )}
        </Box>
      )}
      <GatsbyImage
        style={{
          width: "100%",
          height: hasAspectRatio ? "100%" : undefined,
          position: hasAspectRatio ? "absolute" : undefined,
          inset: hasAspectRatio ? 0 : undefined,
          opacity: !active ? undefined : (!props.metadata.year && !props.metadata.showCaption) ? 0.9 : 0.3,
          transition: "0.25s ease"
        }}
        objectFit={hasAspectRatio ? "cover" : undefined}
        alt={props.metadata.caption}
        image={props.image!}
      />
    </Box>
  );
};

interface ImageItem {
  image: IGatsbyImageData
  metadata: ImageMetadata;
  index: number;
}

const ImageGrid: React.FC<{
  images: IGatsbyImageData[];
  metadata: ImageMetadata[];
  aspectRatio?: number;
  layout?: "columns" | "rows";
  onImageClick?: (index: number) => void;
}> = (props) => {
  const customNumColumns = React.useMemo(() => Math.max(...props.metadata.map(image => image.column ? image.column : 0)), [props.metadata]);
  const numColumns = React.useMemo(() => customNumColumns <= 0 ? defaultNumColumns : customNumColumns, [customNumColumns, props.metadata]);

  const rows = React.useMemo(() => {
    if (props.layout !== "rows") {
      return [];
    }
    const result: ImageItem[][] = [];
    for (let i = 0; i < props.images.length; ++i) {
      const image = props.images[i];
      const metadata = props.metadata[i];
      const col = metadata.column && metadata.column > 0 ? metadata.column : 1;
      const prevRow = result[result.length - 1];
      const prevMetaCol = prevRow ? prevRow[prevRow.length - 1].metadata.column : undefined;
      const prevCol = prevMetaCol && prevMetaCol > 0 ? prevMetaCol : 1;
      if (!prevRow || col <= prevCol) {
        result.push([{ image, metadata, index: i }]);
      } else {
        prevRow.push({ image, metadata, index: i });
      }
    }
    return result;
  }, [props.layout, props.images, props.metadata]);

  const sortedImages = React.useMemo(() => {
    if (customNumColumns <= 0) {
      return props.images.map((image, idx): ImageItem[] => [{
        image,
        metadata: props.metadata[idx],
        index: idx,
      }]);
    }

    const grid: ImageItem[][] = [];
    for (let i = 0; i < props.images.length; ++i) {
      const image = props.images[i];
      const metadata = props.metadata[i]
      if (!metadata.column || metadata.column <= 0) {
        continue;
      }
      const currIndex = metadata.column - 1;
      for (let j = grid.length; j <= currIndex; ++j) {
        grid.push([]);
      }
      grid[currIndex].push({
        image,
        metadata,
        index: i
      });
    }

    console.log(grid);

    return grid;
  }, [customNumColumns, props.images, props.metadata]);

  if (props.layout === "rows") {
    return (
      <Stack spacing={1.5} sx={{ mt: 4 }}>
        {rows.map((row, rowIdx) => (
          <Grid
            key={`row-${rowIdx}`}
            container
            columns={row.length}
            columnSpacing={1.5}
            rowSpacing={1.5}
            sx={{ justifyContent: "center" }}
          >
            {row.map((imageItem, colIdx) => (
              <Grid
                key={`image-${imageItem.metadata.caption}-${rowIdx}-${colIdx}`}
                size={{
                  xs: row.length,
                  sm: row.length,
                  md: 1,
                }}
              >
                <Image
                  image={imageItem.image}
                  metadata={imageItem.metadata}
                  numColumns={row.length}
                  aspectRatio={props.aspectRatio}
                  onClick={props.onImageClick ? () => props.onImageClick?.(imageItem.index) : undefined}
                />
              </Grid>
            ))}
          </Grid>
        ))}
      </Stack>
    );
  }

  return (
    <Grid container sx={{ mt: 4, justifyContent: "center" }} rowSpacing={1.5} columns={numColumns} columnSpacing={1}>
      {sortedImages.map((images, colIdx) => {
        const imageElements = images.map((imageItem, rowIdx) => {
          const metadata = imageItem.metadata;
          const key = `image-${metadata.caption}-${colIdx}-${rowIdx}`;

          return (
            <Image
              image={imageItem.image}
              key={key}
              metadata={metadata}
              numColumns={numColumns}
              maxWidth={metadata.width === numColumns ? maxWidthSingleImage : undefined}
              aspectRatio={props.aspectRatio}
              onClick={props.onImageClick ? () => props.onImageClick?.(imageItem.index) : undefined}
            />
          );
        });

        if (imageElements.length === 0) {
          return null;
        }
        if (customNumColumns <= 0 && imageElements.length === 1) {
          return (
            <Grid
              key={`col-${colIdx}`}
              size={{
                xs: 12,
                sm: 12,
                md: images[0].metadata.width && images[0].metadata.width > 0 ? images[0].metadata.width : numColumns,
              }}
            >
              {imageElements[0]}
            </Grid>
          );
        }
        return (
          <Grid
            key={`col-${colIdx}`}
            size={{
              xs: 12,
              sm: 12,
              md: 1,
            }}
          >
            <Stack spacing={1.5}>
              {imageElements}
            </Stack>
          </Grid>
        );
      })}
    </Grid>
  );
};

export default ImageGrid;
