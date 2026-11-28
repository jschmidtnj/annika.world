import * as React from "react";
import { graphql, PageProps } from "gatsby";
import { getImage, ImageDataLike } from "gatsby-plugin-image";
import Layout from "../components/Layout";
import ImageGrid, { ImageMetadata } from "../components/ImageGrid";

interface MaterialData {
  markdownRemark: {
    frontmatter: {
      aspectRatio?: number;
      images: ({
        image: ImageDataLike;
      } & ImageMetadata)[];
    };
  };
}

const MaterialPage: React.FC<PageProps<MaterialData>> = (props) => {
  const images = React.useMemo(
    () =>
      props.data.markdownRemark.frontmatter.images.map((img) =>
        getImage(img.image)!
      ),
    [props.data.markdownRemark.frontmatter.images]
  );
  const metadata = React.useMemo(
    () =>
      props.data.markdownRemark.frontmatter.images.map((img) => ({
        caption: img.caption,
        showCaption: img.showCaption,
        column: img.column,
        year: img.year,
      })),
    [props.data.markdownRemark.frontmatter.images]
  );
  return (
    <Layout>
      <ImageGrid
        images={images}
        metadata={metadata}
        aspectRatio={props.data.markdownRemark.frontmatter.aspectRatio}
      />
    </Layout>
  );
};

export default MaterialPage;

export const pageQuery = graphql`
  query {
    markdownRemark(fileAbsolutePath: { regex: "/.*/content/pages/material.md$/" }) {
      frontmatter {
        aspectRatio
        images {
          image {
            childImageSharp {
              gatsbyImageData(
                placeholder: BLURRED
                formats: [AUTO, WEBP, AVIF]
                layout: FULL_WIDTH
              )
            }
          }
          caption
          showCaption
          year
          column
        }
      }
    }
  }
`;
